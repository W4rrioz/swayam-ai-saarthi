import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Laptop, LogIn } from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import CaptchaWidget from '../components/CaptchaWidget';
import { signInWithEmail } from '../lib/auth';
import { t } from '../lib/i18n';
import {
  getCaptchaSiteKey,
  isAccountSessionSharedMode,
  isAccountsEnabled,
} from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function LoginPage() {
  const language = useAppLanguage();
  const navigate = useNavigate();
  const accountsOn = isAccountsEnabled();
  const captchaRequired = Boolean(getCaptchaSiteKey());

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sharedComputer, setSharedComputer] = useState<boolean>(() => isAccountSessionSharedMode());
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [unverifiedNotice, setUnverifiedNotice] = useState(false);

  if (!accountsOn) {
    return <AccountsDisabledCard language={language} />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);
    setUnverifiedNotice(false);

    if (captchaRequired && !captchaToken) {
      setErrorText(t('auth.captchaRequired', language));
      return;
    }

    setSubmitting(true);
    try {
      const res = await signInWithEmail({
        email,
        password,
        sharedComputer,
        captchaToken,
      });

      if (!res.ok) {
        if (res.reason === 'rate_limited') {
          setErrorText(t('auth.rateLimited', language));
        } else if (res.reason === 'invalid_credentials') {
          setErrorText(t('login.invalidCredentials', language));
        } else {
          setErrorText(t('auth.unavailable', language));
        }
        return;
      }

      setPassword('');
      if (!res.emailVerified) {
        setUnverifiedNotice(true);
        return;
      }

      navigate('/account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-8 max-w-xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('auth.eyebrow', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <LogIn className="h-7 w-7 text-[var(--color-peacock)] shrink-0" aria-hidden="true" />
          {t('login.title', language)}
        </h1>
        <p className="type-lede">{t('login.subtitle', language)}</p>
      </header>

      <section className="card p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--color-ink)]">
              {t('auth.emailLabel', language)}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--color-ink)]">
              {t('auth.passwordLabel', language)}
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input w-full"
            />
          </div>

          <div className="rounded-xl border border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] p-3.5 space-y-1.5">
            <label className="flex items-start gap-2.5 text-xs font-semibold text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={sharedComputer}
                onChange={(e) => setSharedComputer(e.target.checked)}
                className="mt-0.5"
              />
              <span className="inline-flex items-center gap-1.5">
                <Laptop className="h-3.5 w-3.5 text-[var(--color-saffron-500)]" aria-hidden="true" />
                {t('auth.sharedDeviceQuestion', language)}
              </span>
            </label>
            <p className="text-xs text-[var(--color-ink-soft)] ps-6">
              {t('auth.sharedDeviceHint', language)}
            </p>
          </div>

          <CaptchaWidget language={language} onTokenChange={setCaptchaToken} />

          {unverifiedNotice && (
            <div role="status" className="panel p-3.5 text-xs text-[var(--color-ink)]">
              {t('login.unverifiedBanner', language)}
            </div>
          )}

          {errorText && (
            <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
              {errorText}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? t('login.submittingBtn', language) : t('login.submitBtn', language)}
            </button>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link to="/reset-password" className="underline text-[var(--color-peacock)]">
                {t('login.forgotLink', language)}
              </Link>
              <Link to="/signup" className="underline text-[var(--color-peacock)]">
                {t('login.createLink', language)}
              </Link>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
