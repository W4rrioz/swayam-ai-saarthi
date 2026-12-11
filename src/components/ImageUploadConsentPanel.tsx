import { ShieldCheck } from 'lucide-react';
import { t } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

interface ImageUploadConsentPanelProps {
  purpose: 'marksheet' | 'photo-doubt';
  language: LanguageCode;
  onAccept: () => void;
  onCancel: () => void;
}

export default function ImageUploadConsentPanel({
  purpose,
  language,
  onAccept,
  onCancel,
}: ImageUploadConsentPanelProps) {
  const isPhotoDoubt = purpose === 'photo-doubt';

  return (
    <div
      role="region"
      aria-label={t(isPhotoDoubt ? 'tutor.photoConsentAria' : 'coach.ocrConsentAria', language)}
      className="rounded-xl border border-[var(--color-saffron-400)] bg-[var(--color-saffron-50)]/70 p-4 space-y-3 text-xs text-[var(--color-ink)]"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="h-4 w-4 text-[var(--color-saffron-600)] shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">
            {t(isPhotoDoubt ? 'tutor.photoConsentHeading' : 'coach.ocrConsentHeading', language)}
          </p>
          <ul className="list-disc ps-4 space-y-1 text-[var(--color-ink-soft)]">
            <li>
              <strong>{t('coach.ocrWhatLabel', language)}</strong>{' '}
              {t(isPhotoDoubt ? 'tutor.photoWhatText' : 'coach.ocrWhatText', language)}
            </li>
            <li>
              <strong>{t('coach.ocrWhereLabel', language)}</strong>{' '}
              {t('coach.ocrWherePart1', language)} <code>/api/gemini</code>{' '}
              {t('coach.ocrWherePart2', language)}
            </li>
            <li>
              <strong>{t('coach.ocrNoStoreLabel', language)}</strong>{' '}
              {t('coach.ocrNoStorePart1', language)} <code>localStorage</code>
              {t(isPhotoDoubt ? 'tutor.photoNoStorePart2' : 'coach.ocrNoStorePart2', language)}
            </li>
            <li>{t('coach.ocrRedactTip', language)}</li>
          </ul>
          <p className="text-[11px] text-[var(--color-ink-mute)]">
            {t(isPhotoDoubt ? 'tutor.photoSessionNote' : 'coach.ocrSessionNote', language)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onAccept} className="btn-primary !py-1.5 !px-3.5 !text-xs">
          {t('coach.ocrAcceptBtn', language)}
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost !py-1.5 !px-3 !text-xs">
          {t(isPhotoDoubt ? 'tutor.photoDeclineBtn' : 'coach.ocrDeclineBtn', language)}
        </button>
      </div>
    </div>
  );
}
