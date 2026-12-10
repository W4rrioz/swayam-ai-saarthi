import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppLanguage } from '../lib/useLanguage';

export default function AboutPage() {
  const language = useAppLanguage();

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
            {t('nav.settings', language)}
          </Link>
        </div>
      </section>
    </div>
  );
}
