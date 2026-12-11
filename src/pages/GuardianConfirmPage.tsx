import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import { t } from '../lib/i18n';
import { isAccountsEnabled, isMinorSignupEnabled } from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function GuardianConfirmPage() {
  const language = useAppLanguage();
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const mode = searchParams.get('mode') === 'revoke' ? 'revoke' : 'confirm';

  const accountsOn = isAccountsEnabled();
  const minorOn = isMinorSignupEnabled();

  const [token] = useState(initialToken);
  const [agreed, setAgreed] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [doneStatus, setDoneStatus] = useState<'confirmed' | 'revoked' | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('token=')) {
      window.history.replaceState({}, '', '/guardian/confirm');
    }
  }, []);

  if (!accountsOn || !minorOn) {
    return <AccountsDisabledCard language={language} />;
  }

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/guardian/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'confirm',
          token,
          agreed,
          guardianName,
        }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string; status?: string } | null;
      if (!res.ok) {
        setErrorText(json?.error ?? t('auth.unavailable', language));
        return;
      }
      setDoneStatus('confirmed');
    } catch {
      setErrorText(t('auth.unavailable', language));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async () => {
    if (submitting) return;
    setErrorText(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/guardian/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'revoke',
          token,
        }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setErrorText(json?.error ?? t('auth.unavailable', language));
        return;
      }
      setDoneStatus('revoked');
    } catch {
      setErrorText(t('auth.unavailable', language));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-8 max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('guardian.eyebrow', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-[var(--color-peacock)] shrink-0" aria-hidden="true" />
          {mode === 'revoke'
            ? t('guardian.revokeTitle', language)
            : t('guardian.confirmTitle', language)}
        </h1>
      </header>

      <section className="panel p-5 sm:p-6 space-y-2">
        <h2 className="type-md">{t('guardian.noticeStoredTitle', language)}</h2>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
          {t('guardian.noticeStoredBody', language)}
        </p>
        <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed pt-1">
          {t('guardian.noticeControlBody', language)}
        </p>
      </section>

      {doneStatus ? (
        <div role="status" className="card p-6 space-y-4">
          <p className="text-sm text-[var(--color-ink)] flex items-start gap-2">
            <CheckCircle2 className="h-5 w-5 text-[var(--color-emeraldx-500)] shrink-0 mt-0.5" />
            <span>
              {doneStatus === 'confirmed'
                ? t('guardian.confirmedDone', language)
                : t('guardian.revokedDone', language)}
            </span>
          </p>
          <Link to="/" className="btn-primary inline-flex !text-xs">
            {t('nav.home', language)}
          </Link>
        </div>
      ) : mode === 'revoke' ? (
        <div className="card p-6 space-y-4">
          <p className="text-sm text-[var(--color-ink)] leading-relaxed">
            {t('guardian.revokeExplain', language)}
          </p>
          {errorText && (
            <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
              {errorText}
            </p>
          )}
          <button
            type="button"
            disabled={submitting || !token}
            onClick={handleRevoke}
            className="btn-primary bg-[var(--color-danger)]"
          >
            {t('guardian.revokeConfirmBtn', language)}
          </button>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="card p-6 space-y-4" noValidate>
          {!token && (
            <div role="alert" className="panel p-3.5 text-xs text-[var(--color-danger)] flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{t('guardian.missingToken', language)}</span>
            </div>
          )}

          <label className="flex items-start gap-2.5 text-xs sm:text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1"
            />
            <span className="text-[var(--color-ink)]">{t('guardian.tickLabel', language)}</span>
          </label>

          <div className="space-y-1.5">
            <label htmlFor="guardian-typed-name" className="block text-xs font-semibold text-[var(--color-ink)]">
              {t('guardian.nameLabel', language)}
            </label>
            <input
              id="guardian-typed-name"
              type="text"
              required
              maxLength={100}
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              className="input w-full"
            />
          </div>

          {errorText && (
            <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
              {errorText}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !token}
            className="btn-primary"
          >
            {t('guardian.confirmBtn', language)}
          </button>
        </form>
      )}
    </div>
  );
}
