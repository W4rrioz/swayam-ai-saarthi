import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { OWNER_CONFIG, type OwnerConfig } from '../config/owner';
import { t } from '../lib/i18n';
import { useAppLanguage } from '../lib/useLanguage';

export interface AboutPageProps {
  owner?: OwnerConfig;
}

export default function AboutPage({ owner = OWNER_CONFIG }: AboutPageProps) {
  const language = useAppLanguage();
  const ownerName = owner.ownerName.trim();
  const contactEmail = owner.grievanceEmail.trim() || owner.securityEmail.trim();
  const productionDomain = owner.productionDomain.trim();

  return (
    <div className="container-x py-8 max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('about.kicker', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <BookOpen className="h-8 w-8 text-[var(--color-saffron-500)] shrink-0" />
          {t('about.title', language)}
        </h1>
        <p className="type-lede max-w-2xl">{t('about.lead', language)}</p>
      </header>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('about.privacyFirstTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('about.privacyFirstBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('about.independenceTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('footer.affiliationNotice', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('about.ownerHeading', language)}</h2>
        {ownerName || contactEmail || productionDomain ? (
          <div className="text-sm text-[var(--color-ink-soft)] space-y-1">
            {ownerName && (
              <p>
                <span className="font-semibold text-[var(--color-ink)]">
                  {t('privacy.operatorLabel', language)}{' '}
                </span>
                {ownerName}
              </p>
            )}
            {contactEmail && (
              <p>
                <span className="font-semibold text-[var(--color-ink)]">
                  {t('privacy.grievanceEmailLabel', language)}{' '}
                </span>
                <a href={`mailto:${contactEmail}`} className="underline text-[var(--color-peacock)]">
                  {contactEmail}
                </a>
              </p>
            )}
            {productionDomain && <p className="text-xs font-mono">{productionDomain}</p>}
          </div>
        ) : (
          <p className="text-sm text-[var(--color-ink-soft)]">
            {t('about.ownerPending', language)}
          </p>
        )}
      </section>

      <section className="panel p-5 sm:p-6 space-y-3">
        <h2 className="type-md">{t('about.linksHeading', language)}</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/privacy" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('footer.privacyLink', language)}
          </Link>
          <Link to="/terms" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('footer.termsLink', language)}
          </Link>
          <Link to="/help" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('help.navLabel', language)}
          </Link>
          <Link to="/settings" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('nav.accessibility', language)}
          </Link>
        </div>
      </section>
    </div>
  );
}
