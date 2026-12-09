import { Link } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import { getFriendlyAiErrorMessage, type AiError } from '../lib/ai';

interface AiErrorBannerProps {
  error: AiError | null;
  onDismiss?: () => void;
  className?: string;
}

export default function AiErrorBanner({
  error,
  onDismiss,
  className = '',
}: AiErrorBannerProps) {
  if (!error) return null;

  const isInfo = error.code === 'NO_KEY';
  const message = getFriendlyAiErrorMessage(error);

  return (
    <div
      role="alert"
      className={`rounded-xl border p-3 text-xs flex flex-wrap items-start justify-between gap-2 ${
        isInfo
          ? 'border-[var(--color-saffron-300)] bg-[var(--color-saffron-50)] text-[var(--color-ink)]'
          : 'border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 text-[var(--color-ink)]'
      } ${className}`}
    >
      <div className="flex items-start gap-2 min-w-0 flex-1">
        <AlertCircle
          className={`h-4 w-4 shrink-0 mt-0.5 ${
            isInfo ? 'text-[var(--color-saffron-600)]' : 'text-[var(--color-danger)]'
          }`}
        />
        <div className="space-y-1 min-w-0">
          <p className="leading-relaxed">{message}</p>
          {error.code === 'NO_KEY' && (
            <Link to="/settings" className="btn-text !py-0 !text-xs inline-flex">
              Configure API Key in Settings →
            </Link>
          )}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] p-0.5 cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
