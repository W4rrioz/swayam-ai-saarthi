import { Link } from 'react-router-dom';
import { t } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

export default function AiDisclaimer({
  language = 'en',
  className = '',
}: {
  language?: LanguageCode;
  className?: string;
}) {
  return (
    <p
      data-testid="ai-disclaimer"
      className={`text-[11px] leading-snug text-[var(--color-ink-mute)] ${className}`.trim()}
    >
      <span>{t('ai.disclaimer', language)}</span>{' '}
      <Link to="/terms" className="underline hover:text-[var(--color-ink)]">
        {t('ai.disclaimerTermsLink', language)}
      </Link>
      {' · '}
      <Link to="/help" className="underline hover:text-[var(--color-ink)]">
        {t('ai.disclaimerHelpLink', language)}
      </Link>
    </p>
  );
}
