import { useEffect, useId, useRef, useState } from 'react';
import { t } from '../lib/i18n';
import { getCaptchaSiteKey } from '../lib/supabase';
import type { LanguageCode } from '../types/app';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset?: (widgetId?: string) => void;
      remove?: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let turnstileLoadPromise: Promise<void> | null = null;

function ensureTurnstileLoaded(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }
  if (window.turnstile) return Promise.resolve();
  if (turnstileLoadPromise) return turnstileLoadPromise;

  turnstileLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load verification')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load bot-check verification'));
    document.head.appendChild(script);
  });

  return turnstileLoadPromise;
}

export interface CaptchaWidgetProps {
  language: LanguageCode;
  onTokenChange: (token: string | null) => void;
}

export default function CaptchaWidget({ language, onTokenChange }: CaptchaWidgetProps) {
  const siteKey = getCaptchaSiteKey();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const labelId = useId();
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let active = true;
    let widgetId: string | undefined;

    ensureTurnstileLoaded()
      .then(() => {
        if (!active || !hostRef.current || !window.turnstile) return;
        widgetId = window.turnstile.render(hostRef.current, {
          sitekey: siteKey,
          callback: (token: string) => onTokenChange(token),
          'expired-callback': () => onTokenChange(null),
          'error-callback': () => {
            onTokenChange(null);
            if (active) setLoadFailed(true);
          },
        });
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });

    return () => {
      active = false;
      if (widgetId && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // ignore cleanup failure
        }
      }
    };
  }, [siteKey, onTokenChange]);

  if (!siteKey) return null;

  return (
    <div className="space-y-1.5" data-testid="captcha-widget" aria-labelledby={labelId}>
      <p id={labelId} className="text-xs font-semibold text-[var(--color-ink)]">
        {t('auth.captchaLabel', language)}
      </p>
      <div ref={hostRef} className="min-h-[65px]" />
      {loadFailed && (
        <p className="text-xs text-[var(--color-danger)]">
          {t('auth.captchaLoadError', language)}
        </p>
      )}
    </div>
  );
}
