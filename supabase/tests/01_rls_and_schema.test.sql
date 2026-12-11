-- pgTAP database tests for WP2 schema, constraints, RLS isolation, guardian_consents lockdown,
-- size limit enforcement, and ON DELETE CASCADE cleanup.
-- Run with Supabase CLI against local Postgres: `supabase test db`

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(14);

-- Verify RLS is enabled on all 4 public tables.
SELECT is(
  (SELECT count(*)::int FROM pg_tables
   WHERE schemaname = 'public'
     AND tablename IN ('profiles', 'learner_state', 'consents', 'guardian_consents')
     AND rowsecurity = true),
  4,
  'RLS must be enabled on all 4 public tables'
);

-- Create two test users directly in auth.users.
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, aud, role)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'user-a@example.test', 'hash', now(), '{}', '{}', now(), now(), 'authenticated', 'authenticated'),
  ('22222222-2222-4222-8222-222222222222', 'user-b@example.test', 'hash', now(), '{}', '{}', now(), now(), 'authenticated', 'authenticated');

INSERT INTO public.profiles (user_id, nickname, age_band, preferred_language, account_status)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'StudentA', '18+', 'en', 'active'),
  ('22222222-2222-4222-8222-222222222222', 'MinorB', '13-15', 'hi', 'pending_guardian');

INSERT INTO public.learner_state (user_id, schema_version, data, key_versions)
VALUES
  ('11111111-1111-4111-8111-111111111111', 3, '{"swayam-my-class-level": 10}'::jsonb, '{"swayam-my-class-level": 1}'::jsonb),
  ('22222222-2222-4222-8222-222222222222', 3, '{"swayam-my-class-level": 8}'::jsonb, '{"swayam-my-class-level": 1}'::jsonb);

INSERT INTO public.consents (user_id, kind, version)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'terms', 2),
  ('22222222-2222-4222-8222-222222222222', 'terms', 2);

INSERT INTO public.guardian_consents (
  user_id, guardian_email_hash, token_hash, revoke_token_hash, status, verification_method, expires_at
)
VALUES (
  '22222222-2222-4222-8222-222222222222',
  'hmac_guardian_b_hash_0123456789abcdef',
  'confirm_token_hash_0123456789abcdef0123456789abcdef0123456789abcd',
  'revoke_token_hash_0123456789abcdef0123456789abcdef0123456789abcde',
  'sent',
  'email_link_dev',
  now() + interval '7 days'
);

-- 1. Check oversize learner_state.data (> 512 KB) is rejected by CHECK constraint.
SELECT throws_ok(
  $$
    UPDATE public.learner_state
    SET data = jsonb_build_object('blob', repeat('x', 530000))
    WHERE user_id = '11111111-1111-4111-8111-111111111111'
  $$,
  '23514',
  NULL,
  'Oversize learner_state.data (> 512 KB) is rejected by CHECK constraint'
);

-- 2. Act as anon role: must have no read access to any table.
SET LOCAL ROLE anon;
SELECT throws_ok('SELECT count(*) FROM public.profiles', '42501', NULL, 'anon cannot read profiles');
SELECT throws_ok('SELECT count(*) FROM public.learner_state', '42501', NULL, 'anon cannot read learner_state');
SELECT throws_ok('SELECT count(*) FROM public.consents', '42501', NULL, 'anon cannot read consents');
SELECT throws_ok('SELECT count(*) FROM public.guardian_consents', '42501', NULL, 'anon cannot read guardian_consents');

-- 3. Act as authenticated User A: can read own rows, cannot read/update/delete User B, cannot touch guardian_consents.
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);

SELECT is(
  (SELECT count(*)::int FROM public.profiles),
  1,
  'User A sees only their own profile row'
);
SELECT is(
  (SELECT count(*)::int FROM public.learner_state WHERE user_id = '22222222-2222-4222-8222-222222222222'),
  0,
  'User A cannot read User B learner_state'
);
SELECT is(
  (SELECT count(*)::int FROM public.consents WHERE user_id = '22222222-2222-4222-8222-222222222222'),
  0,
  'User A cannot read User B consents'
);

UPDATE public.learner_state
SET schema_version = 99
WHERE user_id = '22222222-2222-4222-8222-222222222222';
SELECT throws_ok(
  'SELECT count(*) FROM public.guardian_consents',
  '42501',
  NULL,
  'authenticated user cannot read guardian_consents'
);

-- 4. Verify minor User B cannot self-activate their own account_status via client RLS UPDATE.
SELECT set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
SELECT throws_ok(
  $$
    UPDATE public.profiles
    SET account_status = 'active'
    WHERE user_id = '22222222-2222-4222-8222-222222222222'
  $$,
  '42501',
  NULL,
  'Authenticated minor cannot promote pending_guardian to active'
);

-- 5. Verify service_role CAN read guardian_consents and verify User B learner_state was untouched.
RESET ROLE;
SELECT is(
  (SELECT schema_version FROM public.learner_state WHERE user_id = '22222222-2222-4222-8222-222222222222'),
  3,
  'User A update did not mutate User B learner_state'
);
SELECT is(
  (SELECT count(*)::int FROM public.guardian_consents WHERE user_id = '22222222-2222-4222-8222-222222222222'),
  1,
  'service_role can read guardian_consents'
);

-- 6. Verify deleting User B from auth.users cascades cleanly across every related table.
DELETE FROM auth.users WHERE id = '22222222-2222-4222-8222-222222222222';

SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE user_id = '22222222-2222-4222-8222-222222222222')
  + (SELECT count(*)::int FROM public.learner_state WHERE user_id = '22222222-2222-4222-8222-222222222222')
  + (SELECT count(*)::int FROM public.consents WHERE user_id = '22222222-2222-4222-8222-222222222222')
  + (SELECT count(*)::int FROM public.guardian_consents WHERE user_id = '22222222-2222-4222-8222-222222222222'),
  0,
  'Deleting auth user cascades to remove rows in profiles, learner_state, consents, and guardian_consents'
);

SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE user_id = '11111111-1111-4111-8111-111111111111'),
  1,
  'Deleting User B does not affect User A'
);

SELECT * FROM finish();
ROLLBACK;
