import { EmailDeliveryError, resolveEmailSender } from '../../shared/email';
import { GuardianVerifierError, resolveGuardianVerifier } from '../../shared/guardianVerification';
import { OWNER_CONFIG } from '../../src/config/owner';
import {
  createRateLimiter,
  enforceRateLimit,
  getHeader,
  hmacServerIdentifier,
  parseJsonRequestBody,
  requireJsonContentType,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../shared/serverHttp';
import {
  createServerSupabaseAdminClient,
  generateRandomHexToken,
  sha256Hex,
  verifySupabaseUserFromRequest,
} from '../../shared/supabaseServer';

const MAX_GUARDIAN_REQUEST_BYTES = 2048;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const guardianRequestRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:guardian:req',
  maxRequests: 10,
  windowMs: 60_000,
  windowStr: '1 m',
});

function resolveAppOrigin(req: VercelRequestLike): string {
  const domain = OWNER_CONFIG.productionDomain.trim();
  if (domain) {
    return domain.includes('://') ? domain.replace(/\/+$/, '') : `https://${domain}`;
  }

  const origin = getHeader(req.headers, 'origin')?.trim();
  if (origin) {
    try {
      const parsed = new URL(origin);
      const isLocal =
        parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
      if (parsed.protocol === 'https:' || isLocal) {
        return parsed.origin;
      }
    } catch {
      // fall back below
    }
  }
  return 'http://127.0.0.1:5173';
}

export async function handleGuardianRequest(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.', code: 'INVALID_INPUT' });
    return;
  }

  if (!requireJsonContentType(req, res)) return;

  const allowed = await enforceRateLimit(req, res, guardianRequestRateLimiter);
  if (!allowed) return;

  const parsed = parseJsonRequestBody(req, res, MAX_GUARDIAN_REQUEST_BYTES);
  if (!parsed) return;

  const user = await verifySupabaseUserFromRequest(req, { skipCache: true });
  if (!user || !user.emailVerified) {
    res.status(401).json({
      error: 'Please verify your email and sign in before requesting guardian confirmation.',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  if (user.ageBand === '18+') {
    res.status(400).json({
      error: 'Guardian confirmation is only required for learners aged 13–17.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  if (user.accountStatus === 'active') {
    res.status(200).json({ ok: true, status: 'active' });
    return;
  }

  const guardianEmailRaw = typeof parsed.guardianEmail === 'string' ? parsed.guardianEmail.trim() : '';
  if (!guardianEmailRaw || guardianEmailRaw.length > 254 || !EMAIL_RE.test(guardianEmailRaw)) {
    res.status(400).json({
      error: 'Please enter a valid parent or guardian email address.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  let verifier;
  try {
    verifier = resolveGuardianVerifier();
    await verifier.start({ userId: user.userId, guardianEmail: guardianEmailRaw });
  } catch (err) {
    if (err instanceof GuardianVerifierError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(503).json({
      error: 'Guardian verification is not available right now.',
      code: 'VERIFIER_UNAVAILABLE',
    });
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

  const confirmToken = generateRandomHexToken(32);
  const revokeToken = generateRandomHexToken(32);
  const [tokenHash, revokeTokenHash, guardianEmailHash] = await Promise.all([
    sha256Hex(confirmToken),
    sha256Hex(revokeToken),
    hmacServerIdentifier('guardian', guardianEmailRaw.toLowerCase(), 48),
  ]);

  const expiresAtIso = new Date(Date.now() + SEVEN_DAYS_MS).toISOString();

  // Expire any previous pending invites for this learner so only the newest invite works.
  await admin
    .from('guardian_consents')
    .update({ status: 'expired' })
    .eq('user_id', user.userId)
    .eq('status', 'sent');

  const { error: insertError } = await admin.from('guardian_consents').insert({
    user_id: user.userId,
    guardian_email_hash: guardianEmailHash,
    token_hash: tokenHash,
    revoke_token_hash: revokeTokenHash,
    status: 'sent',
    verification_method: verifier.method,
    expires_at: expiresAtIso,
  });

  if (insertError) {
    res.status(500).json({
      error: 'Could not create guardian confirmation request.',
      code: 'UPSTREAM',
    });
    return;
  }

  const origin = resolveAppOrigin(req);
  const confirmUrl = `${origin}/guardian/confirm?token=${encodeURIComponent(confirmToken)}`;
  const revokeUrl = `${origin}/guardian/confirm?mode=revoke&token=${encodeURIComponent(revokeToken)}`;

  try {
    const emailSender = resolveEmailSender();
    await emailSender.sendEmail({
      to: guardianEmailRaw,
      subject: 'स्वYAM — Parent / Guardian Consent Request',
      text: [
        'Hello,',
        '',
        'A student aged 13–17 has requested to save their study progress (chapters, saved courses, preferences, and mistakes notebook — never AI chats or uploaded photos) on स्वYAM.',
        '',
        'To review the details and confirm parental/guardian consent (link valid for 7 days):',
        confirmUrl,
        '',
        'If you did NOT agree or want to cancel and delete all account data immediately, open this link:',
        revokeUrl,
        '',
        'Thank you,',
        'स्वYAM Study Companion',
      ].join('\n'),
    });
  } catch (err) {
    await admin.from('guardian_consents').update({ status: 'expired' }).eq('token_hash', tokenHash);
    if (err instanceof EmailDeliveryError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    res.status(502).json({
      error: 'Could not send guardian confirmation email right now.',
      code: 'EMAIL_SEND_FAILED',
    });
    return;
  }

  res.status(200).json({ ok: true, status: 'sent', expiresAt: expiresAtIso });
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleGuardianRequest(req, res);
}
