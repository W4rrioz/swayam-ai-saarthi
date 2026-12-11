import { resolvePositiveIntEnv, type VercelRequestLike, type VercelResponseLike } from '../../shared/serverHttp';
import {
  constantTimeEqualString,
  createServerSupabaseAdminClient,
  deleteSupabaseAuthUserById,
  extractBearerToken,
} from '../../shared/supabaseServer';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_RETENTION_DAYS = 365;
const MAX_PURGE_BATCH = 200;

export async function handlePurgeInactiveCron(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.', code: 'INVALID_INPUT' });
    return;
  }

  const cronSecret = process.env.CRON_SECRET?.trim() ?? '';
  if (!cronSecret) {
    res.status(503).json({
      error: 'Cron secret is not configured on the server.',
      code: 'SERVICE_MISCONFIGURED',
    });
    return;
  }

  const presented = extractBearerToken(req);
  if (!presented || !constantTimeEqualString(presented, cronSecret)) {
    res.status(401).json({ error: 'Unauthorized.', code: 'UNAUTHORIZED' });
    return;
  }

  const purgeEnabled = process.env.ACCOUNT_PURGE_ENABLED?.trim().toLowerCase() === 'true';
  if (!purgeEnabled) {
    res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'ACCOUNT_PURGE_ENABLED is off.',
      purgedCount: 0,
    });
    return;
  }

  const admin = createServerSupabaseAdminClient();
  if (!admin) {
    res.status(503).json({
      error: 'Supabase service credentials are not configured.',
      code: 'SERVICE_MISCONFIGURED',
    });
    return;
  }

  const retentionDays = resolvePositiveIntEnv(
    process.env.ACCOUNT_RETENTION_DAYS,
    DEFAULT_RETENTION_DAYS,
    1
  );
  const cutoffIso = new Date(Date.now() - retentionDays * 86_400_000).toISOString();

  const { data: staleRows, error } = await admin
    .from('profiles')
    .select('user_id')
    .lt('last_active_at', cutoffIso)
    .limit(MAX_PURGE_BATCH);

  if (error) {
    res.status(502).json({
      error: 'Could not query inactive profiles.',
      code: 'UPSTREAM',
    });
    return;
  }

  const rows = Array.isArray(staleRows) ? (staleRows as Array<{ user_id?: unknown }>) : [];
  let purgedCount = 0;
  let failedCount = 0;

  for (const row of rows) {
    if (typeof row.user_id !== 'string' || !row.user_id.trim()) continue;
    const deleted = await deleteSupabaseAuthUserById(row.user_id);
    if (deleted) {
      purgedCount += 1;
    } else {
      failedCount += 1;
    }
  }

  // Log aggregate counts only — never log user IDs or emails.
  console.info(
    JSON.stringify({
      event: 'inactive_account_purge',
      retentionDays,
      purgedCount,
      failedCount,
    })
  );

  res.status(200).json({
    ok: true,
    skipped: false,
    retentionDays,
    cutoffIso,
    purgedCount,
    failedCount,
  });
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handlePurgeInactiveCron(req, res);
}
