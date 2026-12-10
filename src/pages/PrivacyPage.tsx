import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { CONSENT_VERSION } from '../lib/consent';
import { t } from '../lib/i18n';
import { STORAGE_KEYS } from '../lib/storage';
import { useAppLanguage } from '../lib/useLanguage';

export const PRIVACY_LAST_UPDATED = '2026-12-10';

export default function PrivacyPage() {
  const language = useAppLanguage();
  const storageKeyList = Object.values(STORAGE_KEYS);

  return (
    <div className="container-x py-8 max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('privacy.kicker', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <Shield className="h-8 w-8 text-[var(--color-peacock)] shrink-0" />
          {t('privacy.title', language)}
        </h1>
        <p className="type-lede max-w-2xl">{t('privacy.intro', language)}</p>
        <p className="text-xs text-[var(--color-ink-mute)]">
          {t('legal.lastUpdatedLabel', language)} {PRIVACY_LAST_UPDATED} · AI Consent v{CONSENT_VERSION}
        </p>
      </header>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.noAccountTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.noAccountBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-3">
        <h2 className="type-md">{t('privacy.storedTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.storedBody', language)}
        </p>
        <ul className="grid gap-1.5 sm:grid-cols-2 text-xs font-mono text-[var(--color-ink-soft)]">
          {storageKeyList.map((key) => (
            <li key={key} className="tonal px-2.5 py-1.5 rounded">
              <code>{key}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.leavesTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.leavesBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.ipTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.ipBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.thirdPartyTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.thirdPartyBody', language)}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-3">
        <h2 className="type-md">{t('privacy.controlTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.controlBody', language)}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link to="/settings" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('nav.settings', language)}
          </Link>
          <Link to="/helper" className="btn-ghost !py-1.5 !px-3 !text-xs">
            {t('nav.helper', language)}
          </Link>
        </div>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.parentsTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('privacy.parentsBody', language)}
        </p>
        <p className="text-xs text-[var(--color-ink-mute)]">
          {'{{OWNER: parental consent approach, lawyer to advise before 13 May 2027}}'}
        </p>
      </section>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('privacy.grievanceTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)]">
          {'{{OWNER: grievance officer name, email, response time}}'}
        </p>
      </section>
    </div>
  );
}
