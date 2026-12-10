import { Info } from 'lucide-react';
import { t } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

export default function SampleListingsNotice({
  language = 'en',
  className = '',
}: {
  language?: LanguageCode;
  className?: string;
}) {
  return (
    <div
      role="note"
      data-testid="sample-listings-notice"
      className={`rounded-xl border border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] px-3.5 py-2.5 text-xs text-[var(--color-ink)] flex items-start gap-2 ${className}`.trim()}
    >
      <Info className="h-4 w-4 shrink-0 text-[var(--color-saffron-600)] mt-0.5" aria-hidden="true" />
      <div className="space-y-0.5">
        <p>{t('courses.sampleNotice', language)}</p>
        <p className="text-[11px] text-[var(--color-ink-soft)]">
          {t('courses.illustrativeFigures', language)}
        </p>
      </div>
    </div>
  );
}
