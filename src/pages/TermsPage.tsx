import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { OWNER_CONFIG, type OwnerConfig } from '../config/owner';
import { t } from '../lib/i18n';
import { useAppLanguage } from '../lib/useLanguage';

export const TERMS_LAST_UPDATED = '2026-12-10';

export interface TermsPageProps {
  owner?: OwnerConfig;
}

// OWNER: governing law and liability wording to be drafted/reviewed by Indian counsel before public launch (see docs/OWNER_ACTIONS.md).
export default function TermsPage({ owner = OWNER_CONFIG }: TermsPageProps) {
  const language = useAppLanguage();
  const governingLawText = owner.governingLaw.trim();

  return (
    <div className="container-x py-8 max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('terms.kicker', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <FileText className="h-8 w-8 text-[var(--color-saffron-500)] shrink-0" />
          {t('terms.title', language)}
        </h1>
        <p className="type-lede max-w-2xl">{t('terms.intro', language)}</p>
        <p className="text-xs text-[var(--color-ink-mute)]">
          {t('legal.lastUpdatedLabel', language)} {TERMS_LAST_UPDATED}
        </p>
      </header>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('terms.aiTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('terms.aiBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-3">
        <h2 className="type-md">{t('terms.adviceTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('terms.adviceBody', language)}
        </p>
        <div>
          <Link to="/help" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('help.navLabel', language)}
          </Link>
        </div>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('terms.sampleTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('terms.sampleBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('terms.useTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('terms.useBody', language)}
        </p>
      </section>

      {governingLawText && (
        <section className="panel p-5 sm:p-6 space-y-2">
          <h2 className="type-md">{t('terms.lawTitle', language)}</h2>
          <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
            {governingLawText}
          </p>
        </section>
      )}
    </div>
  );
}
