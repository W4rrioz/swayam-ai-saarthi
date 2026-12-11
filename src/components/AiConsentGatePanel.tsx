import { useState } from 'react';
import { Laptop, ShieldCheck } from 'lucide-react';
import {
  declineAiConsentOffline,
  grantAiConsent,
  type AiConsentRecord,
} from '../lib/consent';
import { t } from '../lib/i18n';
import {
  isSharedComputerMode,
  setSharedComputerMode,
} from '../lib/storage';
import type { LanguageCode } from '../types/app';

export interface AiConsentGatePanelProps {
  language?: LanguageCode;
  compact?: boolean;
  onGranted: (record: AiConsentRecord) => void;
  onDeclineOffline: () => void;
}

export default function AiConsentGatePanel({
  language = 'en',
  compact = false,
  onGranted,
  onDeclineOffline,
}: AiConsentGatePanelProps) {
  const [sharedChoice, setSharedChoice] = useState<boolean>(() => isSharedComputerMode());

  const handleGrant = () => {
    setSharedComputerMode(sharedChoice);
    const record = grantAiConsent();
    onGranted(record);
  };

  const handleDecline = () => {
    setSharedComputerMode(sharedChoice);
    declineAiConsentOffline();
    onDeclineOffline();
  };

  return (
    <section
      role="region"
      aria-label={t('aiConsent.title', language)}
      data-testid="ai-consent-gate"
      className={`rounded-2xl border border-[var(--color-peacock)]/45 bg-[var(--color-paper-light)] text-[var(--color-ink)] ${
        compact ? 'p-3.5 space-y-2.5 text-xs' : 'p-4 sm:p-5 space-y-3.5 text-xs sm:text-sm'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck
          className="h-5 w-5 shrink-0 text-[var(--color-peacock)] mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1.5 leading-relaxed">
          <p className="font-semibold text-[var(--color-ink)]">{t('aiConsent.title', language)}</p>
          <p className="text-[var(--color-ink-soft)]">{t('aiConsent.whatSent', language)}</p>
          <p className="text-[var(--color-ink-soft)] font-medium">
            {t('aiConsent.doNotType', language)}
          </p>
        </div>
      </div>

      <fieldset className="rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] p-3 space-y-2">
        <legend className="px-1 text-xs font-semibold text-[var(--color-ink)] flex items-center gap-1.5">
          <Laptop className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" aria-hidden="true" />
          {t('aiConsent.sharedQuestion', language)}
        </legend>
        <div className="flex flex-col gap-1.5 text-xs">
          <label className="inline-flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="swayam-shared-computer"
              checked={!sharedChoice}
              onChange={() => setSharedChoice(false)}
              className="mt-0.5"
            />
            <span className="text-[var(--color-ink-soft)]">{t('aiConsent.sharedNo', language)}</span>
          </label>
          <label className="inline-flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="swayam-shared-computer"
              checked={sharedChoice}
              onChange={() => setSharedChoice(true)}
              className="mt-0.5"
            />
            <span className="text-[var(--color-ink-soft)]">
              {t('aiConsent.sharedYes', language)}
            </span>
          </label>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGrant}
          className="btn-primary !py-2 !px-4 !text-xs"
        >
          {t('aiConsent.acceptBtn', language)}
        </button>
        <button
          type="button"
          onClick={handleDecline}
          className="btn-ghost !py-2 !px-3.5 !text-xs"
        >
          {t('aiConsent.declineBtn', language)}
        </button>
      </div>
    </section>
  );
}
