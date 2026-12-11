import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, PhoneCall, Users } from 'lucide-react';
import { HELPLINES } from '../../shared/safety';
import { t, type UiStringKey } from '../lib/i18n';
import { loadPreferences } from '../lib/storage';
import type { LanguageCode } from '../types/app';

export default function HelpPage() {
  const [language, setLanguage] = useState<LanguageCode>(() => loadPreferences().language);

  useEffect(() => {
    const sync = () => setLanguage(loadPreferences().language);
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  return (
    <div className="container-x py-8 max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('help.kicker', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <HeartHandshake className="h-8 w-8 text-[var(--color-peacock)] shrink-0" />
          {t('help.title', language)}
        </h1>
        <p className="type-lede max-w-2xl">{t('help.subtitle', language)}</p>
      </header>

      <section className="panel p-5 sm:p-6 space-y-3">
        <div className="flex items-start gap-3">
          <Users className="h-5 w-5 text-[var(--color-saffron-500)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="type-md">{t('help.talkAdultTitle', language)}</h2>
            <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
              {t('help.talkAdultBody', language)}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3" aria-label={t('help.helplinesHeading', language)}>
        <h2 className="type-md">{t('help.helplinesHeading', language)}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {HELPLINES.map((line) => (
            <article key={line.id} className="card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[var(--color-ink)]">
                  {t(`helpline.${line.id}.name` as UiStringKey, language)}
                </h3>
                <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
                  {t(`helpline.${line.id}.desc` as UiStringKey, language)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={line.telHref}
                  className="btn-primary !py-2 !px-3.5 !text-xs"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  {t('help.callBtn', language, { number: line.number })}
                </a>
                {line.altNumber && line.altTelHref && (
                  <a
                    href={line.altTelHref}
                    className="btn-ghost !py-2 !px-3.5 !text-xs"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    {line.altNumber}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="tonal p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-ink-soft)]">
        <span>{t('help.disclaimerNote', language)}</span>
        <Link to="/" className="btn-ghost !py-1.5 !px-3 !text-xs">
          {t('errorBoundary.home', language)}
        </Link>
      </section>
    </div>
  );
}
