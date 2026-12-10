import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { t } from '../lib/i18n';
import type { LanguageCode } from '../types/app';

export default function AccountsDisabledCard({ language }: { language: LanguageCode }) {
  return (
    <div className="container-x py-10 max-w-2xl">
      <div className="card p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Shield className="h-6 w-6 text-[var(--color-peacock)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="section-title !text-2xl">{t('auth.accountsDisabledTitle', language)}</h1>
            <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
              {t('auth.accountsDisabledDesc', language)}
            </p>
          </div>
        </div>
        <div>
          <Link to="/" className="btn-primary inline-flex">
            {t('auth.continueGuest', language)}
          </Link>
        </div>
      </div>
    </div>
  );
}
