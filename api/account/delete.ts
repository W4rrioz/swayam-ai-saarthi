import {
  createRateLimiter,
  enforceRateLimit,
  parseJsonRequestBody,
  requireJsonContentType,
  type VercelRequestLike,
  type VercelResponseLike,
} from '../../shared/serverHttp';
import {
  _clearSupabaseServerCacheForTests,
  deleteSupabaseAuthUserById,
  verifySupabaseUserFromRequest,
} from '../../shared/supabaseServer';

const MAX_DELETE_BODY_BYTES = 512;

const accountDeleteRateLimiter = createRateLimiter({
  prefix: 'swayam:ratelimit:account:delete',
  maxRequests: 5,
  windowMs: 60_000,
  windowStr: '1 m',
});

export async function handleAccountDelete(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.status(405).json({ error: 'Method not allowed.', code: 'INVALID_INPUT' });
    return;
  }

  if (req.method === 'POST') {
    if (!requireJsonContentType(req, res)) return;
    const parsed = parseJsonRequestBody(req, res, MAX_DELETE_BODY_BYTES);
    if (!parsed) return;
    if (parsed.confirm !== true) {
      res.status(400).json({
        error: 'Explicit deletion confirmation is required.',
        code: 'INVALID_INPUT',
      });
      return;
    }
  }

  const allowed = await enforceRateLimit(req, res, accountDeleteRateLimiter);
  if (!allowed) return;

  const user = await verifySupabaseUserFromRequest(req, { skipCache: true });
  if (!user) {
    res.status(401).json({ error: 'Authentication required.', code: 'UNAUTHORIZED' });
    return;
  }

  const deleted = await deleteSupabaseAuthUserById(user.userId);
  if (!deleted) {
    res.status(502).json({
      error: 'Could not delete the account right now. Please try again shortly.',
      code: 'UPSTREAM',
    });
    return;
  }

  _clearSupabaseServerCacheForTests();
  res.status(200).json({ ok: true, deleted: true });
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleAccountDelete(req, res);
}
