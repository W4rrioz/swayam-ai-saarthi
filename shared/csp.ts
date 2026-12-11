export interface CspBuildOptions {
  supabaseUrl?: string;
  captchaSiteKey?: string;
  plausibleDomain?: string;
}

export function extractOrigin(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Builds the strict Content-Security-Policy header value.
 * - Keeps scripts/styles locked to 'self' (plus style-src-attr 'unsafe-inline' for inline progress widths).
 * - Adds only the exact Supabase origin when VITE_SUPABASE_URL is known; otherwise uses the
 *   scoped fallback `https://*.supabase.co` so preview/deployments work without wildcard `*`.
 * - Adds Cloudflare Turnstile sources ONLY when a bot-check site key is configured.
 */
export function buildContentSecurityPolicy(options: CspBuildOptions = {}): string {
  const supabaseOrigin = extractOrigin(options.supabaseUrl);
  const hasCaptcha = Boolean(options.captchaSiteKey?.trim());
  const plausibleOrigin = extractOrigin(
    options.plausibleDomain?.trim()
      ? options.plausibleDomain.includes('://')
        ? options.plausibleDomain
        : `https://${options.plausibleDomain}`
      : undefined
  );

  const scriptSrc = ["'self'"];
  const connectSrc = ["'self'"];
  const frameSrc = ['https://www.youtube-nocookie.com'];

  if (supabaseOrigin) {
    connectSrc.push(supabaseOrigin);
  } else {
    // Fallback when vercel.json is static before deploy-time project URL is set; narrow to your
    // exact https://<project-ref>.supabase.co origin in production once provisioned.
    connectSrc.push('https://*.supabase.co');
  }

  if (hasCaptcha) {
    const turnstileOrigin = 'https://challenges.cloudflare.com';
    scriptSrc.push(turnstileOrigin);
    frameSrc.push(turnstileOrigin);
    connectSrc.push(turnstileOrigin);
  }

  if (plausibleOrigin) {
    scriptSrc.push(plausibleOrigin);
    connectSrc.push(plausibleOrigin);
  }

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com https://i.ytimg.com",
    "font-src 'self'",
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
    "media-src 'self' blob:",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ];

  return directives.join('; ');
}
