import { useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { AiAction } from '../../shared/prompts';
import { submitAiFeedback, type FeedbackRating } from '../lib/feedback';
import { t } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

export interface AiFeedbackButtonsProps {
  action: AiAction;
  language?: LanguageCode;
  classLevel?: string | number | null;
  compact?: boolean;
  className?: string;
}

export default function AiFeedbackButtons({
  action,
  language = 'en',
  classLevel,
  compact = false,
  className = '',
}: AiFeedbackButtonsProps) {
  const [submitted, setSubmitted] = useState<FeedbackRating | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleRate = async (rating: FeedbackRating) => {
    if (submitting || submitted !== null) return;
    setSubmitting(true);
    setFailed(false);
    const result = await submitAiFeedback({
      action,
      rating,
      language,
      classLevel,
    });
    setSubmitting(false);
    if (result.ok) {
      setSubmitted(rating);
    } else {
      setFailed(true);
    }
  };

  const buttonPadding = compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-[11px]';

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1.5 ${className}`.trim()}
      role="group"
      aria-label={t('ai.feedback.prompt', language)}
    >
      {!compact && (
        <span className="text-[11px] text-[var(--color-ink-mute)]">
          {t('ai.feedback.prompt', language)}
        </span>
      )}
      <button
        type="button"
        disabled={submitting || submitted !== null}
        aria-pressed={submitted === 'up'}
        aria-label={t('ai.feedback.upAria', language)}
        title={t('ai.feedback.upAria', language)}
        onClick={() => void handleRate('up')}
        className={`inline-flex items-center gap-1 rounded-full border transition-colors cursor-pointer disabled:cursor-default ${buttonPadding} ${
          submitted === 'up'
            ? 'border-[var(--color-emeraldx-500)] bg-[var(--color-emeraldx-500)]/15 text-[var(--color-emeraldx-500)] font-semibold'
            : 'border-[var(--color-ink-line)] bg-[var(--color-paper-light)] text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] disabled:opacity-60'
        }`}
      >
        <ThumbsUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        disabled={submitting || submitted !== null}
        aria-pressed={submitted === 'down'}
        aria-label={t('ai.feedback.downAria', language)}
        title={t('ai.feedback.downAria', language)}
        onClick={() => void handleRate('down')}
        className={`inline-flex items-center gap-1 rounded-full border transition-colors cursor-pointer disabled:cursor-default ${buttonPadding} ${
          submitted === 'down'
            ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-500)]/15 text-[var(--color-saffron-600)] font-semibold'
            : 'border-[var(--color-ink-line)] bg-[var(--color-paper-light)] text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] disabled:opacity-60'
        }`}
      >
        <ThumbsDown className="h-3 w-3" />
      </button>
      {submitted && (
        <span className="text-[11px] text-[var(--color-ink-mute)]">
          {t('ai.feedback.thanks', language)}
        </span>
      )}
      {failed && (
        <span className="text-[11px] text-[var(--color-danger)]">
          {t('ai.feedback.error', language)}
        </span>
      )}
    </div>
  );
}
