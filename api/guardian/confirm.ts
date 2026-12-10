import { GuardianVerifierError, resolveGuardianVerifier } from '../../shared/guardianVerification';
import { sanitizeInlineText } from '../../shared/prompts';
import {
  createRateLimiter,
  enforceRateLimit,
  parseJsonRequestBody,
  requireJsonContentType,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../shared/serverHttp';
import {
  constantTimeEqualString,
  createServerSupabaseAdminClient,
  deleteSupabaseAuthUserById,
  sha256Hex,
} from '../../shared/supabaseServer';

const MAX_CONFIRM_BODY_BYTES = 2048;
const TOKEN_FORMAT_RE = /^[A-Za-z0-9_-]{32,128}$/;

const guardianConfirmRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:guardian:confirm',
  maxRequests: 20,
  windowMs: 60_000,
  windowStr: '1 m',
});

interface GuardianConsentRow {
  id: string;
  user_id: string;
  token_hash: string;
  revoke_token_hash: string;
  status: 'sent' | 'confirmed' | 'expired' | 'revoked';
  verification_method: string;
  expires_at: string;
}

export async function handleGuardianConfirm(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.', code: 'INVALID_INPUT' });
    return;
  }

  if (!requireJsonContentType(req, res)) return;

  const allowed = await enforceRateLimit(req, res, guardianConfirmRateLimiter);
  if (!allowed) return;

  const parsed = parseJsonRequestBody(req, res, MAX_CONFIRM_BODY_BYTES);
  if (!parsed) return;

  const action = parsed.action === 'revoke' ? 'revoke' : 'confirm';
  const token = typeof parsed.token === 'string' ? parsed.token.trim() : '';

  if (!TOKEN_FORMAT_RE.test(token)) {
    res.status(400).json({ error: 'Invalid or malformed confirmation token.', code: 'INVALID_TOKEN' });
    return;
  }

  const admin = createServerSupabaseAdminClient();
  if (!admin) {
    res.status(503).json({
      error: 'Account service is not configured on the server.',
      code: 'SERVICE_MISCONFIGURED',
    });
    return;
  }

  const tokenHash = await sha256Hex(token);
  const matchColumn = action === 'revoke' ? 'revoke_token_hash' : 'token_hash';

  const { data: rowData, error: lookupError } = await admin
    .from('guardian_consents')
    .select('id, user_id, token_hash, revoke_token_hash, status, verification_method, expires_at')
    .eq(matchColumn, tokenHash)
    .maybeSingle();

  const row = (rowData ?? null) as GuardianConsentRow | null;
  const storedHash = action === 'revoke' ? row?.revoke_token_hash : row?.token_hash;

  if (lookupError || !row || !storedHash || !constantTimeEqualString(storedHash, tokenHash)) {
    res.status(400).json({ error: 'Confirmation link is invalid or unavailable.', code: 'INVALID_TOKEN' });
    return;
  }

  if (action === 'revoke') {
    if (row.status === 'revoked') {
      res.status(409).json({
        error: 'This consent request was already revoked.',
        code: 'TOKEN_ALREADY_USED',
      });
      return;
    }

    await admin.from('guardian_consents').update({ status: 'revoked' }).eq('id', row.id);
    const deleted = await deleteSupabaseAuthUserById(row.user_id);
    if (!deleted) {
      res.status(500).json({
        error: 'Could not finish deleting the account right now.',
        code: 'UPSTREAM',
      });
      return;
    }
    res.status(200).json({ ok: true, status: 'revoked' });
    return;
  }

  // Confirm path: explicit tick box + typed guardian name required.
  if (parsed.agreed !== true) {
    res.status(400).json({
      error: 'Please tick the consent box before confirming.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  const rawGuardianName = typeof parsed.guardianName === 'string' ? parsed.guardianName : '';
  const guardianName = sanitizeInlineText(rawGuardianName).slice(0, 100);
  if (guardianName.length < 2) {
    res.status(400).json({
      error: 'Please type the parent or guardian name.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  if (row.status !== 'sent') {
    res.status(409).json({
      error: 'This confirmation link has already been used or cancelled.',
      code: 'TOKEN_ALREADY_USED',
    });
    return;
  }

  const expiresMs = Date.parse(row.expires_at);
  if (!Number.isFinite(expiresMs) || expiresMs <= Date.now()) {
    await admin.from('guardian_consents').update({ status: 'expired' }).eq('id', row.id);
    res.status(410).json({
      error: 'This confirmation link has expired. Ask the learner to send a new request.',
      code: 'TOKEN_EXPIRED',
    });
    return;
  }

  let verifiedMethod: string;
  try {
    const verifier = resolveGuardianVerifier(row.verification_method);
    const result = await verifier.complete({ token, guardianName });
    if (!result.verified) {
      res.status(403).json({
        error: 'Guardian verification did not succeed.',
        code: 'VERIFICATION_FAILED',
      });
      return;
    }
    verifiedMethod = result.method;
  } catch (err) {
    if (err instanceof GuardianVerifierError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(503).json({
      error: 'Guardian verification is unavailable in this environment.',
      code: 'VERIFIER_UNAVAILABLE',
    });
    return;
  }

  const nowIso = new Date().toISOString();
  const { data: updatedConsent, error: updateConsentError } = await admin
    .from('guardian_consents')
    .update({ status: 'confirmed', confirmed_at: nowIso, verification_method: verifiedMethod })
    .eq('id', row.id)
    .eq('status', 'sent')
    .select('id')
    .maybeSingle();

  if (updateConsentError || !updatedConsent) {
    res.status(409).json({
      error: 'This confirmation link has already been used.',
      code: 'TOKEN_ALREADY_USED',
    });
    return;
  }

  const { error: activateError } = await admin
    .from('profiles')
    .update({ account_status: 'active' })
    .eq('user_id', row.user_id);

  if (activateError) {
    res.status(500).json({
      error: 'Could not activate the student account right now.',
      code: 'UPSTREAM',
    });
    return;
  }

  res.status(200).json({ ok: true, status: 'confirmed', method: verifiedMethod });
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleGuardianConfirm(req, res);
}
