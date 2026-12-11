import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const MIGRATION_PATH = path.join('supabase', 'migrations', '202612100001_accounts_rls.sql');
const CONFIG_PATH = path.join('supabase', 'config.toml');
const PGTAP_PATH = path.join('supabase', 'tests', '01_rls_and_schema.test.sql');

describe('WP2 Supabase schema, constraints, RLS policies, and pgTAP tests', () => {
  it('defines config.toml and all 4 required tables with cascade delete and size/enum checks', () => {
    const config = fs.readFileSync(CONFIG_PATH, 'utf8');
    expect(config).toContain('minimum_password_length = 10');
    expect(config).toContain('enable_confirmations = true');

    const sql = fs.readFileSync(MIGRATION_PATH, 'utf8');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.profiles');
    expect(sql).toContain('char_length(nickname) <= 30');
    expect(sql).toContain("age_band IN ('13-15', '16-17', '18+')");
    expect(sql).not.toMatch(/\bdate_of_birth\b|\bdob\b|\bbirth_date\b/i);
    expect(sql).toContain("account_status IN ('pending_guardian', 'active', 'suspended')");

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.learner_state');
    expect(sql).toContain('octet_length(data::text) <= 524288');

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.consents');
    expect(sql).toContain("kind IN ('terms', 'privacy', 'ai_features', 'data_sync', 'marks_sync')");

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.guardian_consents');
    expect(sql).toContain('guardian_email_hash text NOT NULL');
    expect(sql).toContain('token_hash text NOT NULL UNIQUE');
    expect(sql).toContain("status IN ('sent', 'confirmed', 'expired', 'revoked')");

    // All tables reference auth.users (id) ON DELETE CASCADE
    const cascadeCount = (sql.match(/REFERENCES auth\.users \(id\) ON DELETE CASCADE/g) ?? []).length;
    expect(cascadeCount).toBe(4);
  });

  it('enables RLS on every public table, revokes anon, locks guardian_consents to service_role, and guards SQL functions', () => {
    const sql = fs.readFileSync(MIGRATION_PATH, 'utf8');

    for (const table of ['profiles', 'learner_state', 'consents', 'guardian_consents']) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }

    expect(sql).toContain('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;');
    expect(sql).toContain('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon;');
    expect(sql).toContain('REVOKE ALL ON public.guardian_consents FROM authenticated;');
    // Zero policies created on guardian_consents
    expect(sql).not.toMatch(/CREATE POLICY\s+[^\s]+\s+ON public\.guardian_consents/i);

    // Every SQL function uses SECURITY INVOKER and explicit search_path
    expect(sql).toContain('SECURITY INVOKER');
    expect(sql).not.toContain('SECURITY DEFINER');
    expect(sql).toContain('SET search_path = public, pg_catalog');
  });

  it('includes pgTAP tests covering cross-user isolation, anon lockout, 512KB limit, guardian_consents lock, and cascade delete', () => {
    const tap = fs.readFileSync(PGTAP_PATH, 'utf8');
    expect(tap).toContain('SET LOCAL ROLE anon');
    expect(tap).toContain('SET LOCAL ROLE authenticated');
    expect(tap).toContain('repeat(\'x\', 530000)');
    expect(tap).toContain('guardian_consents');
    expect(tap).toContain('DELETE FROM auth.users');
    expect(tap).toContain("UPDATE public.profiles\n    SET account_status = 'active'");
  });
});
