import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound } from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import CaptchaWidget from '../components/CaptchaWidget';
import { completePasswordReset, requestPasswordReset } from '../lib/auth';
import { t } from '../lib/i18n';
import { getCaptchaSiteKey, isAccountsEnabled } from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function ResetPasswordPage() {
  const language = useAppLanguage();
  const [searchParams] = useSearchParams();
  const isUpdateMode = searchParams.get('mode') === 'update';
  const accountsOn = isAccountsEnabled();
  const captchaRequired = Boolean(getCaptchaSiteKey());

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [neutralSent, setNeutralSent] = useState(false);
  const [updatedDone, setUpdatedDone] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!accountsOn) {
    return <AccountsDisabledCard language={language} />;
  }

  const handleRequestReset = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);

    if (captchaRequired && !captchaToken) {
      setErrorText(t('auth.captchaRequired', language));
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset({ email, captchaToken });
      if (res.ok) {
        setNeutralSent(true);
        return;
      }
      if (res.reason === 'invalid_email') {
        setErrorText(t('auth.invalidEmail', language));
      } else if (res.reason === 'rate_limited') {
        setErrorText(t('auth.rateLimited', language));
      } else {
        setErrorText(t('auth.unavailable', language));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);

    setSubmitting(true);
    try {
      const res = await completePasswordReset(newPassword);
      if (res.ok) {
        setUpdatedDone(true);
        setNewPassword('');
        return;
      }
      if (res.reason === 'password_invalid') {
        if (res.passwordIssue === 'too_long') {
          setErrorText(t('auth.pwErrorLong', language));
        } else if (res.passwordIssue === 'common_password') {
          setErrorText(t('auth.pwErrorCommon', language));
        } else {
          setErrorText(t('auth.pwErrorShort', language));
        }
      } else {
        setErrorText(t('auth.unavailable', language));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-8 max-w-xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('auth.eyebrow', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <KeyRound className="h-7 w-7 text-[var(--color-saffron-500)] shrink-0" aria-hidden="true" />
          {isUpdateMode ? t('reset.newPasswordTitle', language) : t('reset.title', language)}
        </h1>
        {!isUpdateMode && <p className="type-lede">{t('reset.subtitle', language)}</p>}
      </header>

      <section className="card p-5 sm:p-6">
        {isUpdateMode ? (
          updatedDone ? (
            <div role="status" className="panel p-4 space-y-3">
              <p className="text-sm text-[var(--color-ink)] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--color-emeraldx-500)]" />
                {t('reset.updatedDone', language)}
              </p>
              <Link to="/account" className="btn-primary inline-flex !text-xs">
                {t('nav.account', language)}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="reset-new-pw" className="block text-xs font-semibold text-[var(--color-ink)]">
                  {t('auth.passwordLabel', language)}
                </label>
                <input
                  id="reset-new-pw"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input w-full"
                />
                <p className="text-xs text-[var(--color-ink-mute)]">{t('auth.passwordHint', language)}</p>
              </div>
              {errorText && (
                <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
                  {errorText}
                </p>
              )}
              <button type="submit" disabled={submitting} className="btn-primary">
                {t('reset.updateBtn', language)}
              </button>
            </form>
          )
        ) : neutralSent ? (
          <div role="status" data-testid="reset-neutral-confirmation" className="panel p-4 space-y-3">
            <p className="text-sm text-[var(--color-ink)] flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-[var(--color-emeraldx-500)] shrink-0 mt-0.5" />
              <span>{t('reset.neutralSubmitted', language)}</span>
            </p>
            <Link to="/login" className="btn-ghost inline-flex !text-xs">
              {t('nav.signIn', language)}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                {t('auth.emailLabel', language)}
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input w-full"
              />
            </div>

            <CaptchaWidget language={language} onTokenChange={setCaptchaToken} />

            {errorText && (
              <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
                {errorText}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={submitting} className="btn-primary">
                {t('reset.sendBtn', language)}
              </button>
              <Link to="/login" className="text-xs underline text-[var(--color-peacock)]">
                {t('nav.signIn', language)}
              </Link>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
