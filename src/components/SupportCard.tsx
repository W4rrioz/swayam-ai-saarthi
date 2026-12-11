import { PhoneCall, ShieldAlert, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HELPLINES, buildSupportMessage } from '../../shared/safety';
import { t, type UiStringKey } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

export interface SupportCardProps {
  language?: LanguageCode;
  customText?: string;
  compact?: boolean;
  variant?: 'full' | 'hint';
  className?: string;
  onNavigate?: () => void;
}

export default function SupportCard({
  language = 'en',
  customText,
  compact = false,
  variant = 'full',
  className = '',
  onNavigate,
}: SupportCardProps) {
  if (variant === 'hint') {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="crisis-support-hint"
        className={`rounded-xl border border-[var(--color-peacock)]/40 bg-[var(--color-paper-light)] px-3 py-2 text-xs text-[var(--color-ink-soft)] flex flex-wrap items-center justify-between gap-2 ${className}`.trim()}
      >
        <div className="flex flex-wrap items-center gap-2">
          <HeartHandshake
            className="h-4 w-4 shrink-0 text-[var(--color-peacock)]"
            aria-hidden="true"
          />
          <span>{t('support.hintText', language)}</span>
          <span className="inline-flex flex-wrap items-center gap-1.5">
            {HELPLINES.map((line) => (
              <a
                key={line.id}
                href={line.telHref}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-ink)] hover:border-[var(--color-peacock)]"
              >
                <PhoneCall className="h-2.5 w-2.5 text-[var(--color-peacock)]" aria-hidden="true" />
                {line.number}
              </a>
            ))}
          </span>
        </div>
        <Link to="/help" onClick={onNavigate} className="btn-text !py-0 !text-xs shrink-0">
          {t('support.hintHelplinesLink', language)}
        </Link>
      </div>
    );
  }

  const message = customText?.trim() || buildSupportMessage(language);
  const paragraphs = message
    .split('\n')
    .filter((line) => line.trim().length > 0 && !line.trim().startsWith('•'));

  return (
    <section
      role="status"
      aria-live="polite"
      data-testid="crisis-support-card"
      className={`rounded-2xl border border-[var(--color-peacock)]/45 bg-[var(--color-paper-light)] text-[var(--color-ink)] ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
      } ${className}`.trim()}
    >
      <div className="flex items-start gap-2.5">
        <HeartHandshake
          className="h-5 w-5 shrink-0 text-[var(--color-peacock)] mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
          <p className="font-semibold text-[var(--color-ink)]">
            {t('support.heading', language)}
          </p>
          {paragraphs.map((line, i) => (
            <p key={i} className="text-[var(--color-ink-soft)]">
              {line}
            </p>
          ))}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {HELPLINES.map((line) => (
          <div
            key={line.id}
            className="rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] p-2.5 space-y-1"
          >
            <p className="text-xs font-semibold text-[var(--color-ink)]">
              {t(`helpline.${line.id}.name` as UiStringKey, language)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={line.telHref}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--color-peacock)] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
              >
                <PhoneCall className="h-3 w-3" aria-hidden="true" />
                {line.number}
              </a>
              {line.altNumber && line.altTelHref && (
                <a
                  href={line.altTelHref}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-peacock)]"
                >
                  <PhoneCall className="h-3 w-3" aria-hidden="true" />
                  {line.altNumber}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--color-ink-line)] text-xs">
        <span className="inline-flex items-center gap-1 text-[var(--color-ink-mute)]">
          <ShieldAlert className="h-3.5 w-3.5 text-[var(--color-peacock)]" aria-hidden="true" />
          {t('support.studyCanWait', language)}
        </span>
        <Link to="/help" onClick={onNavigate} className="btn-text !py-0 !text-xs">
          {t('support.viewHelpPage', language)}
        </Link>
      </div>
    </section>
  );
}
