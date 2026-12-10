-- WP2: Optional student accounts schema & strict Row Level Security for स्वYAM
-- Privacy & safety invariants:
--   - Age band only ('13-15', '16-17', '18+'); date of birth is never stored.
--   - Under-18 profiles always start as 'pending_guardian' and cannot self-activate from clients.
--   - learner_state.data is capped at 512 KB (524288 bytes) and never stores chats, AI caches, or photos.
--   - guardian_consents has RLS enabled with zero client policies (service_role access only).
--   - anon role has zero access to any table or RPC in public.

BEGIN;

CREATE TABLE IF NOT EXISTS public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  nickname text CHECK (nickname IS NULL OR char_length(nickname) <= 30),
  age_band text NOT NULL CHECK (age_band IN ('13-15', '16-17', '18+')),
  preferred_language text NOT NULL DEFAULT 'en' CHECK (char_length(preferred_language) BETWEEN 2 AND 10),
  account_status text NOT NULL DEFAULT 'pending_guardian' CHECK (account_status IN ('pending_guardian', 'active', 'suspended')),
  marks_sync_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_active_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.learner_state (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  schema_version integer NOT NULL DEFAULT 3 CHECK (schema_version >= 1 AND schema_version <= 100),
  data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (
    jsonb_typeof(data) = 'object' AND octet_length(data::text) <= 524288
  ),
  key_versions jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (
    jsonb_typeof(key_versions) = 'object' AND octet_length(key_versions::text) <= 16384
  ),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('terms', 'privacy', 'ai_features', 'data_sync', 'marks_sync')),
  version integer NOT NULL CHECK (version >= 1),
  granted_at timestamptz NOT NULL DEFAULT now(),
  withdrawn_at timestamptz NULL,
  CONSTRAINT consents_user_kind_version_unique UNIQUE (user_id, kind, version)
);

CREATE TABLE IF NOT EXISTS public.guardian_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  guardian_email_hash text NOT NULL CHECK (char_length(guardian_email_hash) >= 16),
  token_hash text NOT NULL UNIQUE CHECK (char_length(token_hash) >= 32),
  revoke_token_hash text NOT NULL UNIQUE CHECK (char_length(revoke_token_hash) >= 32),
  status text NOT NULL CHECK (status IN ('sent', 'confirmed', 'expired', 'revoked')),
  verification_method text NOT NULL CHECK (char_length(verification_method) BETWEEN 1 AND 64),
  expires_at timestamptz NOT NULL,
  confirmed_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS consents_user_id_idx ON public.consents (user_id, kind);
CREATE INDEX IF NOT EXISTS guardian_consents_user_id_idx ON public.guardian_consents (user_id, status);
CREATE INDEX IF NOT EXISTS profiles_last_active_at_idx ON public.profiles (last_active_at);

-- Prevent authenticated clients from bypassing minor protection rules on insert/update.
CREATE OR REPLACE FUNCTION public.enforce_profile_status_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
DECLARE
  caller_role text := COALESCE(current_setting('role', true), '');
  jwt_role text := COALESCE(auth.role(), '');
BEGIN
  IF caller_role = 'service_role' OR jwt_role = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.age_band = '18+' THEN
      NEW.account_status := 'active';
    ELSE
      NEW.account_status := 'pending_guardian';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.age_band IS DISTINCT FROM OLD.age_band THEN
      RAISE EXCEPTION 'age_band cannot be modified after signup' USING ERRCODE = '42501';
    END IF;
    IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
      RAISE EXCEPTION 'account_status can only be updated by the server verifier' USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_profile_status_guard ON public.profiles;
CREATE TRIGGER trg_enforce_profile_status_guard
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_profile_status_guard();

-- Atomic optimistic per-key state write function for WP5.
-- Runs SECURITY INVOKER so RLS on public.learner_state still restricts access to auth.uid().
CREATE OR REPLACE FUNCTION public.push_learner_state_entries(
  p_expected_versions jsonb,
  p_patch jsonb,
  p_schema_version integer DEFAULT 3
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.learner_state%ROWTYPE;
  v_key text;
  v_val jsonb;
  v_expected_raw text;
  v_expected integer;
  v_current integer;
  v_conflicts text[] := ARRAY[]::text[];
  v_next_data jsonb;
  v_next_versions jsonb;
  v_now timestamptz := now();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF p_patch IS NULL OR jsonb_typeof(p_patch) <> 'object' THEN
    RAISE EXCEPTION 'p_patch must be a JSON object' USING ERRCODE = '22023';
  END IF;

  IF p_expected_versions IS NULL OR jsonb_typeof(p_expected_versions) <> 'object' THEN
    RAISE EXCEPTION 'p_expected_versions must be a JSON object' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = v_uid AND account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Account is not active for sync' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.learner_state (user_id, schema_version, data, key_versions, updated_at)
  VALUES (v_uid, GREATEST(1, COALESCE(p_schema_version, 3)), '{}'::jsonb, '{}'::jsonb, v_now)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT *
  INTO v_row
  FROM public.learner_state
  WHERE user_id = v_uid
  FOR UPDATE;

  v_next_data := COALESCE(v_row.data, '{}'::jsonb);
  v_next_versions := COALESCE(v_row.key_versions, '{}'::jsonb);

  FOR v_key, v_val IN SELECT key, value FROM jsonb_each(p_patch)
  LOOP
    v_current := COALESCE((v_next_versions ->> v_key)::integer, 0);
    v_expected_raw := p_expected_versions ->> v_key;
    v_expected := CASE
      WHEN v_expected_raw IS NULL THEN 0
      ELSE v_expected_raw::integer
    END;

    IF v_current <> v_expected THEN
      v_conflicts := array_append(v_conflicts, v_key);
    ELSE
      IF v_val IS NULL OR jsonb_typeof(v_val) = 'null' THEN
        v_next_data := v_next_data - v_key;
      ELSE
        v_next_data := jsonb_set(v_next_data, ARRAY[v_key], v_val, true);
      END IF;
      v_next_versions := jsonb_set(v_next_versions, ARRAY[v_key], to_jsonb(v_current + 1), true);
    END IF;
  END LOOP;

  IF array_length(v_conflicts, 1) IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'conflict_keys', to_jsonb(v_conflicts),
      'schema_version', v_row.schema_version,
      'data', v_row.data,
      'key_versions', v_row.key_versions,
      'updated_at', v_row.updated_at
    );
  END IF;

  UPDATE public.learner_state
  SET
    schema_version = GREATEST(v_row.schema_version, COALESCE(p_schema_version, v_row.schema_version)),
    data = v_next_data,
    key_versions = v_next_versions,
    updated_at = v_now
  WHERE user_id = v_uid;

  RETURN jsonb_build_object(
    'ok', true,
    'conflict_keys', '[]'::jsonb,
    'schema_version', GREATEST(v_row.schema_version, COALESCE(p_schema_version, v_row.schema_version)),
    'data', v_next_data,
    'key_versions', v_next_versions,
    'updated_at', v_now
  );
END;
$$;

-- Enable Row Level Security on every public table.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learner_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_consents ENABLE ROW LEVEL SECURITY;

-- Remove all access from anon across tables and functions in public.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;

-- Explicitly revoke authenticated access to guardian_consents (no policies defined -> service_role only).
REVOKE ALL ON public.guardian_consents FROM authenticated;
GRANT ALL ON public.guardian_consents TO service_role;

-- Signed-in users can read/write ONLY their own rows in profiles, learner_state, and consents.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learner_state TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consents TO authenticated;
GRANT EXECUTE ON FUNCTION public.push_learner_state_entries(jsonb, jsonb, integer) TO authenticated;

DROP POLICY IF EXISTS profiles_self_select ON public.profiles;
CREATE POLICY profiles_self_select ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS profiles_self_insert ON public.profiles;
CREATE POLICY profiles_self_insert ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS profiles_self_update ON public.profiles;
CREATE POLICY profiles_self_update ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS profiles_self_delete ON public.profiles;
CREATE POLICY profiles_self_delete ON public.profiles
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS learner_state_self_all ON public.learner_state;
CREATE POLICY learner_state_self_all ON public.learner_state
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS consents_self_all ON public.consents;
CREATE POLICY consents_self_all ON public.consents
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

COMMIT;
