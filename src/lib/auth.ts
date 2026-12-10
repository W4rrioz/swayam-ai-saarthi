import type { SupabaseClient, User } from '@supabase/supabase-js';
import {
  sanitizeNickname,
  validatePassword,
  type PasswordCheckResult,
} from '../../shared/passwordPolicy';
import { sanitizeInlineText } from '../../shared/prompts';
import { CONSENT_VERSION, grantAiConsent, withdrawAiConsent } from './consent';
import {
  clearSupabaseAuthStorage,
  getSupabaseClient,
  isAccountSessionSharedMode,
  isAccountsEnabled,
  isMinorSignupEnabled,
  setAccountSessionSharedMode,
} from './supabase';
import {
  CURRENT_STORAGE_SCHEMA_VERSION,
  exportLearnerBackup,
  loadPreferences,
  resetLearnerSession,
  type LearnerBackupData,
} from './storage';
import type { LanguageCode } from '../types/app';

export type SignupAgeChoice = 'under-13' | '13-15' | '16-17' | '18+';
export type AccountAgeBand = '13-15' | '16-17' | '18+';
export type AccountStatus = 'pending_guardian' | 'active' | 'suspended';
export type AccountConsentKind = 'terms' | 'privacy' | 'ai_features' | 'data_sync' | 'marks_sync';

export interface AccountProfile {
  userId: string;
  nickname: string | null;
  ageBand: AccountAgeBand;
  preferredLanguage: LanguageCode | string;
  accountStatus: AccountStatus;
  marksSyncEnabled: boolean;
  createdAt: string;
  lastActiveAt: string;
}

export interface AccountConsentRecord {
  id: string;
  kind: AccountConsentKind;
  version: number;
  grantedAt: string;
  withdrawnAt: string | null;
}

export interface AccountSessionSnapshot {
  accountsEnabled: boolean;
  signedIn: boolean;
  emailVerified: boolean;
  userId: string | null;
  email: string | null;
  sharedComputer: boolean;
  profile: AccountProfile | null;
  consents: AccountConsentRecord[];
  accessToken: string | null;
}

export interface SignupConsentChoices {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  aiFeaturesAccepted: boolean;
  dataSyncAccepted: boolean;
}

export const AUTH_CHANGED_EVENT = 'swayam:auth-changed';
export const CURRENT_TERMS_PRIVACY_VERSION = 2;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function notifyAuthChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
  }
}

export function isValidEmailFormat(raw: string): boolean {
  const trimmed = raw.trim();
  return trimmed.length >= 5 && trimmed.length <= 254 && EMAIL_RE.test(trimmed);
}

function mapProfileRow(row: Record<string, unknown>): AccountProfile {
  const ageRaw = row.age_band;
  const ageBand: AccountAgeBand =
    ageRaw === '13-15' || ageRaw === '16-17' || ageRaw === '18+' ? ageRaw : '18+';
  const statusRaw = row.account_status;
  const accountStatus: AccountStatus =
    statusRaw === 'active' || statusRaw === 'pending_guardian' || statusRaw === 'suspended'
      ? statusRaw
      : 'pending_guardian';
  const rawNick = typeof row.nickname === 'string' ? sanitizeNickname(row.nickname) : '';
  return {
    userId: String(row.user_id ?? ''),
    nickname: rawNick || null,
    ageBand,
    preferredLanguage:
      typeof row.preferred_language === 'string' ? sanitizeInlineText(row.preferred_language) : 'en',
    accountStatus,
    marksSyncEnabled: Boolean(row.marks_sync_enabled),
    createdAt: typeof row.created_at === 'string' ? row.created_at : '',
    lastActiveAt: typeof row.last_active_at === 'string' ? row.last_active_at : '',
  };
}

function mapConsentRow(row: Record<string, unknown>): AccountConsentRecord | null {
  const kind = row.kind;
  if (
    kind !== 'terms' &&
    kind !== 'privacy' &&
    kind !== 'ai_features' &&
    kind !== 'data_sync' &&
    kind !== 'marks_sync'
  ) {
    return null;
  }
  return {
    id: String(row.id ?? ''),
    kind,
    version: typeof row.version === 'number' ? row.version : 1,
    grantedAt: typeof row.granted_at === 'string' ? row.granted_at : '',
    withdrawnAt: typeof row.withdrawn_at === 'string' ? row.withdrawn_at : null,
  };
}

function parseUserMetadata(user: User): {
  ageBand: AccountAgeBand;
  nickname: string | null;
  preferredLanguage: string;
  initialConsents: SignupConsentChoices;
} {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawAge = meta.age_band;
  const ageBand: AccountAgeBand =
    rawAge === '13-15' || rawAge === '16-17' || rawAge === '18+' ? rawAge : '18+';
  const nickname =
    typeof meta.nickname === 'string' && sanitizeNickname(meta.nickname)
      ? sanitizeNickname(meta.nickname)
      : null;
  const preferredLanguage =
    typeof meta.preferred_language === 'string' && meta.preferred_language.trim()
      ? sanitizeInlineText(meta.preferred_language).slice(0, 10)
      : loadPreferences().language;

  const ic = (meta.initial_consents ?? {}) as Record<string, unknown>;
  return {
    ageBand,
    nickname,
    preferredLanguage,
    initialConsents: {
      termsAccepted: ic.termsAccepted === true || ic.termsAndPrivacyAccepted === true,
      privacyAccepted: ic.privacyAccepted === true || ic.termsAndPrivacyAccepted === true,
      aiFeaturesAccepted: ic.aiFeaturesAccepted === true,
      dataSyncAccepted: ic.dataSyncAccepted === true,
    },
  };
}

export async function recordAccountConsent(
  client: SupabaseClient,
  userId: string,
  kind: AccountConsentKind,
  version: number,
  granted: boolean
): Promise<void> {
  const nowIso = new Date().toISOString();
  await client.from('consents').upsert(
    {
      user_id: userId,
      kind,
      version,
      granted_at: nowIso,
      withdrawn_at: granted ? null : nowIso,
    },
    { onConflict: 'user_id,kind,version' }
  );
}

async function ensureProfileAndInitialConsents(
  client: SupabaseClient,
  user: User
): Promise<{ profile: AccountProfile | null; consents: AccountConsentRecord[] }> {
  const { data: existingProfile } = await client
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  let profile = existingProfile
    ? mapProfileRow(existingProfile as Record<string, unknown>)
    : null;

  const meta = parseUserMetadata(user);
  if (!profile && user.email_confirmed_at) {
    const initialStatus: AccountStatus = meta.ageBand === '18+' ? 'active' : 'pending_guardian';
    const { data: insertedProfile } = await client
      .from('profiles')
      .upsert(
        {
          user_id: user.id,
          nickname: meta.nickname,
          age_band: meta.ageBand,
          preferred_language: meta.preferredLanguage,
          account_status: initialStatus,
          marks_sync_enabled: false,
        },
        { onConflict: 'user_id' }
      )
      .select('*')
      .maybeSingle();

    if (insertedProfile) {
      profile = mapProfileRow(insertedProfile as Record<string, unknown>);
    }
  }

  const { data: existingConsents } = await client
    .from('consents')
    .select('*')
    .eq('user_id', user.id);

  let consentList = (existingConsents ?? [])
    .map((r) => mapConsentRow(r as Record<string, unknown>))
    .filter((c): c is AccountConsentRecord => c !== null);

  if (consentList.length === 0 && user.email_confirmed_at) {
    const initialRows: Array<{
      user_id: string;
      kind: AccountConsentKind;
      version: number;
      granted_at: string;
      withdrawn_at: string | null;
    }> = [];
    const nowIso = new Date().toISOString();

    if (meta.initialConsents.termsAccepted) {
      initialRows.push({
        user_id: user.id,
        kind: 'terms',
        version: CURRENT_TERMS_PRIVACY_VERSION,
        granted_at: nowIso,
        withdrawn_at: null,
      });
    }
    if (meta.initialConsents.privacyAccepted) {
      initialRows.push({
        user_id: user.id,
        kind: 'privacy',
        version: CURRENT_TERMS_PRIVACY_VERSION,
        granted_at: nowIso,
        withdrawn_at: null,
      });
    }
    if (meta.initialConsents.aiFeaturesAccepted) {
      initialRows.push({
        user_id: user.id,
        kind: 'ai_features',
        version: CONSENT_VERSION,
        granted_at: nowIso,
        withdrawn_at: null,
      });
      grantAiConsent();
    }
    if (meta.initialConsents.dataSyncAccepted) {
      initialRows.push({
        user_id: user.id,
        kind: 'data_sync',
        version: 1,
        granted_at: nowIso,
        withdrawn_at: null,
      });
    }

    if (initialRows.length > 0) {
      await client
        .from('consents')
        .upsert(initialRows, { onConflict: 'user_id,kind,version' });
      const { data: refreshed } = await client
        .from('consents')
        .select('*')
        .eq('user_id', user.id);
      consentList = (refreshed ?? [])
        .map((r) => mapConsentRow(r as Record<string, unknown>))
        .filter((c): c is AccountConsentRecord => c !== null);
    }
  }

  return { profile, consents: consentList };
}

/**
 * Updates `profiles.last_active_at` at most once every 24 hours on verified sign-in.
 */
export async function updateLastActiveIfStale(
  client: SupabaseClient,
  profile: AccountProfile | null
): Promise<void> {
  if (!profile) return;
  const lastMs = Date.parse(profile.lastActiveAt);
  if (Number.isFinite(lastMs) && Date.now() - lastMs < ONE_DAY_MS) {
    return;
  }
  await client
    .from('profiles')
    .update({ last_active_at: new Date().toISOString() })
    .eq('user_id', profile.userId);
}

export async function getAccountSessionSnapshot(): Promise<AccountSessionSnapshot> {
  const enabled = isAccountsEnabled();
  const sharedComputer = isAccountSessionSharedMode();
  if (!enabled) {
    return {
      accountsEnabled: false,
      signedIn: false,
      emailVerified: false,
      userId: null,
      email: null,
      sharedComputer,
      profile: null,
      consents: [],
      accessToken: null,
    };
  }

  const client = await getSupabaseClient();
  if (!client) {
    return {
      accountsEnabled: true,
      signedIn: false,
      emailVerified: false,
      userId: null,
      email: null,
      sharedComputer,
      profile: null,
      consents: [],
      accessToken: null,
    };
  }

  const { data: sessionData } = await client.auth.getSession();
  const session = sessionData?.session;
  if (!session?.user) {
    return {
      accountsEnabled: true,
      signedIn: false,
      emailVerified: false,
      userId: null,
      email: null,
      sharedComputer,
      profile: null,
      consents: [],
      accessToken: null,
    };
  }

  const user = session.user;
  const emailVerified = Boolean(user.email_confirmed_at);
  const { profile, consents } = await ensureProfileAndInitialConsents(client, user);

  return {
    accountsEnabled: true,
    signedIn: true,
    emailVerified,
    userId: user.id,
    email: user.email ? sanitizeInlineText(user.email) : null,
    sharedComputer,
    profile,
    consents,
    accessToken: session.access_token ?? null,
  };
}

export async function getAccessTokenForApi(): Promise<string | null> {
  if (!isAccountsEnabled()) return null;
  const client = await getSupabaseClient();
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    return data?.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export interface SignupParams {
  email: string;
  password: string;
  ageChoice: SignupAgeChoice;
  nickname?: string;
  language: LanguageCode;
  captchaToken?: string | null;
  consents: SignupConsentChoices;
}

export type SignupOutcome =
  | { ok: true; neutralSubmitted: true }
  | {
      ok: false;
      reason:
        | 'accounts_disabled'
        | 'under_13'
        | 'minor_closed'
        | 'invalid_email'
        | 'terms_required'
        | 'password_invalid'
        | 'rate_limited'
        | 'unavailable';
      passwordIssue?: Exclude<PasswordCheckResult, { ok: true }>['reason'];
    };

export async function signUpWithEmail(params: SignupParams): Promise<SignupOutcome> {
  if (!isAccountsEnabled()) {
    return { ok: false, reason: 'accounts_disabled' };
  }
  if (params.ageChoice === 'under-13') {
    return { ok: false, reason: 'under_13' };
  }
  if (
    (params.ageChoice === '13-15' || params.ageChoice === '16-17') &&
    !isMinorSignupEnabled()
  ) {
    return { ok: false, reason: 'minor_closed' };
  }
  if (!params.consents.termsAccepted || !params.consents.privacyAccepted) {
    return { ok: false, reason: 'terms_required' };
  }
  if (!isValidEmailFormat(params.email)) {
    return { ok: false, reason: 'invalid_email' };
  }
  const pwCheck = validatePassword(params.password);
  if (!pwCheck.ok) {
    return { ok: false, reason: 'password_invalid', passwordIssue: pwCheck.reason };
  }

  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, reason: 'unavailable' };
  }

  const safeNickname = params.nickname ? sanitizeNickname(params.nickname) : '';
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined;

  try {
    const { error } = await client.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        emailRedirectTo: redirectTo,
        captchaToken: params.captchaToken ?? undefined,
        data: {
          age_band: params.ageChoice,
          ...(safeNickname ? { nickname: safeNickname } : {}),
          preferred_language: params.language,
          initial_consents: params.consents,
        },
      },
    });

    if (error && (error.status === 429 || /rate limit/i.test(error.message))) {
      return { ok: false, reason: 'rate_limited' };
    }
    // Always return the same neutral confirmation whether the email was already registered or new.
    return { ok: true, neutralSubmitted: true };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export type LoginOutcome =
  | { ok: true; emailVerified: boolean }
  | { ok: false; reason: 'accounts_disabled' | 'invalid_credentials' | 'rate_limited' | 'unavailable' };

export async function signInWithEmail(params: {
  email: string;
  password: string;
  sharedComputer: boolean;
  captchaToken?: string | null;
}): Promise<LoginOutcome> {
  if (!isAccountsEnabled()) {
    return { ok: false, reason: 'accounts_disabled' };
  }
  setAccountSessionSharedMode(params.sharedComputer);
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, reason: 'unavailable' };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
      options: {
        captchaToken: params.captchaToken ?? undefined,
      },
    });

    if (error) {
      if (error.status === 429 || /rate limit/i.test(error.message)) {
        return { ok: false, reason: 'rate_limited' };
      }
      return { ok: false, reason: 'invalid_credentials' };
    }

    const user = data?.user ?? null;
    const verified = Boolean(user?.email_confirmed_at);
    if (user && verified) {
      const { profile } = await ensureProfileAndInitialConsents(client, user);
      await updateLastActiveIfStale(client, profile);
    }

    notifyAuthChanged();
    return { ok: true, emailVerified: verified };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export async function requestPasswordReset(params: {
  email: string;
  captchaToken?: string | null;
}): Promise<{ ok: true } | { ok: false; reason: 'accounts_disabled' | 'invalid_email' | 'rate_limited' | 'unavailable' }> {
  if (!isAccountsEnabled()) {
    return { ok: false, reason: 'accounts_disabled' };
  }
  if (!isValidEmailFormat(params.email)) {
    return { ok: false, reason: 'invalid_email' };
  }

  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, reason: 'unavailable' };
  }

  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback?type=recovery`
      : undefined;

  try {
    const { error } = await client.auth.resetPasswordForEmail(params.email.trim(), {
      redirectTo,
      captchaToken: params.captchaToken ?? undefined,
    });
    if (error && (error.status === 429 || /rate limit/i.test(error.message))) {
      return { ok: false, reason: 'rate_limited' };
    }
    // Always return neutral ok regardless of whether email exists.
    return { ok: true };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export async function completePasswordReset(
  newPassword: string
): Promise<{ ok: true } | { ok: false; reason: 'password_invalid' | 'unavailable'; passwordIssue?: Exclude<PasswordCheckResult, { ok: true }>['reason'] }> {
  const pwCheck = validatePassword(newPassword);
  if (!pwCheck.ok) {
    return { ok: false, reason: 'password_invalid', passwordIssue: pwCheck.reason };
  }
  const client = await getSupabaseClient();
  if (!client) return { ok: false, reason: 'unavailable' };
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, reason: 'unavailable' };
  return { ok: true };
}

export async function handleAuthCallbackFromUrl(
  search: string,
  hash: string
): Promise<{ ok: boolean; isRecovery: boolean }> {
  if (!isAccountsEnabled()) {
    return { ok: false, isRecovery: false };
  }
  const client = await getSupabaseClient();
  if (!client) {
    return { ok: false, isRecovery: false };
  }

  const searchParams = new URLSearchParams(search);
  const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
  const typeParam = searchParams.get('type') ?? hashParams.get('type') ?? '';
  const isRecovery = typeParam === 'recovery';

  const code = searchParams.get('code');
  if (code) {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) return { ok: false, isRecovery };
    if (data?.user) {
      const { profile } = await ensureProfileAndInitialConsents(client, data.user);
      await updateLastActiveIfStale(client, profile);
    }
    notifyAuthChanged();
    return { ok: true, isRecovery };
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  if (accessToken && refreshToken) {
    const { data, error } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState({}, '', '/auth/callback');
    }
    if (error) return { ok: false, isRecovery };
    if (data?.user) {
      const { profile } = await ensureProfileAndInitialConsents(client, data.user);
      await updateLastActiveIfStale(client, profile);
    }
    notifyAuthChanged();
    return { ok: true, isRecovery };
  }

  const { data } = await client.auth.getSession();
  if (data?.session?.user) {
    const { profile } = await ensureProfileAndInitialConsents(client, data.session.user);
    await updateLastActiveIfStale(client, profile);
    notifyAuthChanged();
    return { ok: true, isRecovery };
  }

  return { ok: false, isRecovery };
}

export async function signOutAccount(options: {
  scope?: 'local' | 'global';
  removeDeviceStudyData?: boolean;
}): Promise<void> {
  const scope = options.scope ?? 'local';
  const client = await getSupabaseClient();
  if (client) {
    try {
      await client.auth.signOut({ scope });
    } catch {
      // Clear local auth & storage cleanly even if offline
    }
  }

  const shouldWipeStudyData =
    options.removeDeviceStudyData === true || isAccountSessionSharedMode();
  clearSupabaseAuthStorage();
  if (shouldWipeStudyData) {
    resetLearnerSession();
  }
  notifyAuthChanged();
}

export async function updateAccountNickname(nickname: string): Promise<string | null> {
  const client = await getSupabaseClient();
  if (!client) return null;
  const { data: userRes } = await client.auth.getUser();
  const user = userRes?.user;
  if (!user) return null;

  const clean = sanitizeNickname(nickname);
  const { error } = await client
    .from('profiles')
    .update({ nickname: clean || null })
    .eq('user_id', user.id);
  if (error) throw new Error('Failed to update nickname.');
  notifyAuthChanged();
  return clean || null;
}

export async function setAccountMarksSync(enabled: boolean): Promise<boolean> {
  const client = await getSupabaseClient();
  if (!client) return false;
  const { data: userRes } = await client.auth.getUser();
  const user = userRes?.user;
  if (!user) return false;

  const { error } = await client
    .from('profiles')
    .update({ marks_sync_enabled: enabled })
    .eq('user_id', user.id);
  if (error) throw new Error('Failed to update marks sync setting.');
  await recordAccountConsent(client, user.id, 'marks_sync', 1, enabled);
  notifyAuthChanged();
  return enabled;
}

export async function setAccountDataSyncConsent(enabled: boolean): Promise<void> {
  const client = await getSupabaseClient();
  if (!client) return;
  const { data: userRes } = await client.auth.getUser();
  const user = userRes?.user;
  if (!user) return;
  await recordAccountConsent(client, user.id, 'data_sync', 1, enabled);
  notifyAuthChanged();
}

export async function withdrawAccountConsents(): Promise<void> {
  const client = await getSupabaseClient();
  if (client) {
    const { data: userRes } = await client.auth.getUser();
    const user = userRes?.user;
    if (user) {
      const nowIso = new Date().toISOString();
      await client
        .from('consents')
        .update({ withdrawn_at: nowIso })
        .eq('user_id', user.id)
        .in('kind', ['ai_features', 'data_sync', 'marks_sync'])
        .is('withdrawn_at', null);
      await client
        .from('profiles')
        .update({ marks_sync_enabled: false })
        .eq('user_id', user.id);
    }
  }
  withdrawAiConsent();
  notifyAuthChanged();
}

export async function buildAccountDataExport(): Promise<
  LearnerBackupData & { account?: { profile: AccountProfile | null; consents: AccountConsentRecord[] } }
> {
  const client = await getSupabaseClient();
  if (!client) {
    return exportLearnerBackup();
  }

  const { data: userRes } = await client.auth.getUser();
  const user = userRes?.user;
  if (!user) {
    return exportLearnerBackup();
  }

  const [{ data: profileRow }, { data: consentRows }, { data: stateRow }] = await Promise.all([
    client.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
    client.from('consents').select('*').eq('user_id', user.id),
    client.from('learner_state').select('*').eq('user_id', user.id).maybeSingle(),
  ]);

  const rawData =
    stateRow && typeof (stateRow as { data?: unknown }).data === 'object' && (stateRow as { data?: unknown }).data !== null
      ? ((stateRow as { data: Record<string, unknown> }).data)
      : {};

  const schemaVersion =
    stateRow && typeof (stateRow as { schema_version?: unknown }).schema_version === 'number'
      ? (stateRow as { schema_version: number }).schema_version
      : CURRENT_STORAGE_SCHEMA_VERSION;

  const consents = (consentRows ?? [])
    .map((r) => mapConsentRow(r as Record<string, unknown>))
    .filter((c): c is AccountConsentRecord => c !== null);

  return {
    schemaVersion,
    exportedAt: new Date().toISOString(),
    data: rawData,
    account: {
      profile: profileRow ? mapProfileRow(profileRow as Record<string, unknown>) : null,
      consents,
    },
  };
}

export async function deleteAccountFromServer(): Promise<{ ok: boolean; error?: string }> {
  const token = await getAccessTokenForApi();
  if (!token) {
    return { ok: false, error: 'Sign in required.' };
  }

  try {
    const res = await fetch('/api/account/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ confirm: true }),
    });
    if (!res.ok) {
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      return { ok: false, error: json?.error ?? 'Could not delete account.' };
    }
    const client = await getSupabaseClient();
    if (client) {
      await client.auth.signOut({ scope: 'local' }).catch(() => {});
    }
    clearSupabaseAuthStorage();
    resetLearnerSession();
    notifyAuthChanged();
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error while deleting account.' };
  }
}
