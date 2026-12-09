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
      {t('ai.disclaimer', language)}
    </p>
  );
}
