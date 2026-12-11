// Optional Plausible analytics (disabled unless VITE_PLAUSIBLE_DOMAIN is explicitly set).
// IMPORTANT: Enabling Plausible requires adding the Plausible script/ingest domain (for example
// `https://plausible.io`) to both `script-src` and `connect-src` in `vercel.json`'s CSP header.
export const PLAUSIBLE_SCRIPT_SRC = 'https://plausible.io/js/script.js';
const PLAUSIBLE_SCRIPT_ATTR = 'data-swayam-plausible';
const PLAUSIBLE_DOMAIN_PATTERN = /^[a-zA-Z0-9.-]+(,[a-zA-Z0-9.-]+)*$/;

export interface DoNotTrackSource {
  navigator?: {
    doNotTrack?: string | null;
    msDoNotTrack?: string | null;
    globalPrivacyControl?: boolean;
  };
  window?: {
    doNotTrack?: string | null;
  };
}

function isDntFlagEnabled(value: string | null | undefined): boolean {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'yes';
}

/**
 * Honors browser Do Not Track (DNT) and Global Privacy Control (GPC) signals.
 */
export function isDoNotTrackEnabled(source?: DoNotTrackSource): boolean {
  const nav =
    source?.navigator ??
    (typeof navigator !== 'undefined'
      ? (navigator as Navigator & { msDoNotTrack?: string | null; globalPrivacyControl?: boolean })
      : undefined);
  const win =
    source?.window ??
    (typeof window !== 'undefined'
      ? (window as Window & { doNotTrack?: string | null })
      : undefined);

  if (nav?.globalPrivacyControl === true) return true;
  if (isDntFlagEnabled(nav?.doNotTrack)) return true;
  if (isDntFlagEnabled(nav?.msDoNotTrack)) return true;
  if (isDntFlagEnabled(win?.doNotTrack)) return true;
  return false;
}

export function sanitizePlausibleDomain(domain?: string | null): string | null {
  if (typeof domain !== 'string') return null;
  const trimmed = domain.trim();
  if (!trimmed || trimmed.length > 253) return null;
  if (!PLAUSIBLE_DOMAIN_PATTERN.test(trimmed)) return null;
  return trimmed;
}

export interface AnalyticsInitResult {
  enabled: boolean;
  reason:
    'missing_domain' | 'invalid_domain' | 'do_not_track' | 'no_dom' | 'already_loaded' | 'loaded';
}

export function initOptionalAnalytics(
  domainOverride?: string | null,
  dntSource?: DoNotTrackSource
): AnalyticsInitResult {
  const rawDomain =
    domainOverride !== undefined ? domainOverride : import.meta.env.VITE_PLAUSIBLE_DOMAIN;
  if (typeof rawDomain !== 'string' || rawDomain.trim().length === 0) {
    return { enabled: false, reason: 'missing_domain' };
  }

  const domain = sanitizePlausibleDomain(rawDomain);
  if (!domain) {
    return { enabled: false, reason: 'invalid_domain' };
  }

  if (isDoNotTrackEnabled(dntSource)) {
    return { enabled: false, reason: 'do_not_track' };
  }

  if (typeof document === 'undefined' || !document.head) {
    return { enabled: false, reason: 'no_dom' };
  }

  if (document.querySelector(`script[${PLAUSIBLE_SCRIPT_ATTR}="true"]`)) {
    return { enabled: true, reason: 'already_loaded' };
  }

  const script = document.createElement('script');
  script.defer = true;
  script.src = PLAUSIBLE_SCRIPT_SRC;
  script.setAttribute('data-domain', domain);
  script.setAttribute(PLAUSIBLE_SCRIPT_ATTR, 'true');
  document.head.appendChild(script);

  return { enabled: true, reason: 'loaded' };
}
