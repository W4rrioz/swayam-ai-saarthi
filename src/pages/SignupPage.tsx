import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, UserPlus } from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import CaptchaWidget from '../components/CaptchaWidget';
import {
  signUpWithEmail,
  type SignupAgeChoice,
} from '../lib/auth';
import { t } from '../lib/i18n';
import { getCaptchaSiteKey, isAccountsEnabled, isMinorSignupEnabled } from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function SignupPage() {
  const language = useAppLanguage();
  const accountsOn = isAccountsEnabled();
  const minorSignupOn = isMinorSignupEnabled();
  const captchaRequired = Boolean(getCaptchaSiteKey());

  const [ageChoice, setAgeChoice] = useState<SignupAgeChoice | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [aiFeaturesAccepted, setAiFeaturesAccepted] = useState(false);
  const [dataSyncAccepted, setDataSyncAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submittedNeutral, setSubmittedNeutral] = useState(false);

  if (!accountsOn) {
    return <AccountsDisabledCard language={language} />;
  }

  const isMinorBand = ageChoice === '13-15' || ageChoice === '16-17';
  const showForm =
    ageChoice === '18+' || (isMinorBand && minorSignupOn);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ageChoice || submitting) return;
    setErrorText(null);

    if (captchaRequired && !captchaToken) {
      setErrorText(t('auth.captchaRequired', language));
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUpWithEmail({
        email,
        password,
        ageChoice,
        nickname,
        language,
        captchaToken,
        consents: {
          termsAccepted,
          privacyAccepted,
          aiFeaturesAccepted,
          dataSyncAccepted,
        },
      });

      if (result.ok) {
        setSubmittedNeutral(true);
        setPassword('');
        return;
      }

      switch (result.reason) {
        case 'terms_required':
          setErrorText(t('signup.termsRequired', language));
          break;
        case 'invalid_email':
          setErrorText(t('auth.invalidEmail', language));
          break;
        case 'password_invalid':
          if (result.passwordIssue === 'too_long') {
            setErrorText(t('auth.pwErrorLong', language));
          } else if (result.passwordIssue === 'common_password') {
            setErrorText(t('auth.pwErrorCommon', language));
          } else {
            setErrorText(t('auth.pwErrorShort', language));
          }
          break;
        case 'rate_limited':
          setErrorText(t('auth.rateLimited', language));
          break;
        default:
          setErrorText(t('auth.unavailable', language));
          break;
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-8 max-w-2xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('auth.eyebrow', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <UserPlus className="h-7 w-7 text-[var(--color-saffron-500)] shrink-0" aria-hidden="true" />
          {t('signup.title', language)}
        </h1>
        <p className="type-lede">{t('signup.subtitle', language)}</p>
      </header>

      <section className="card p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="type-md">{t('signup.ageHeading', language)}</h2>
          <p className="text-xs text-[var(--color-ink-soft)]">{t('signup.agePrivacyNote', language)}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label={t('signup.ageHeading', language)}>
          {(
            [
              { value: 'under-13', label: t('signup.ageUnder13', language) },
              { value: '13-15', label: t('signup.age13_15', language) },
              { value: '16-17', label: t('signup.age16_17', language) },
              { value: '18+', label: t('signup.age18Plus', language) },
            ] as Array<{ value: SignupAgeChoice; label: string }>
          ).map((opt) => {
            const active = ageChoice === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setAgeChoice(opt.value);
                  setErrorText(null);
                  setSubmittedNeutral(false);
                }}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-50)] text-[var(--color-saffron-600)]'
                    : 'border-[var(--color-ink-line)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:border-[var(--color-saffron-300)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {ageChoice === 'under-13' && (
          <div role="status" className="panel p-4 space-y-3 bg-[var(--color-paper-dim)]">
            <p className="text-sm text-[var(--color-ink)] leading-relaxed">
              {t('signup.under13Message', language)}
            </p>
            <Link to="/" className="btn-primary inline-flex !text-xs">
              {t('auth.continueGuest', language)}
            </Link>
          </div>
        )}

        {isMinorBand && !minorSignupOn && (
          <div role="status" className="panel p-4 space-y-3 bg-[var(--color-paper-dim)]">
            <p className="text-sm text-[var(--color-ink)] leading-relaxed">
              {t('signup.minorClosedMessage', language)}
            </p>
            <Link to="/" className="btn-primary inline-flex !text-xs">
              {t('auth.continueGuest', language)}
            </Link>
          </div>
        )}

        {submittedNeutral ? (
          <div
            role="status"
            data-testid="signup-neutral-confirmation"
            className="panel p-4 border border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[var(--color-emeraldx-500)] shrink-0 mt-0.5" />
              <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                {t('signup.neutralSubmitted', language)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/login" className="btn-ghost !text-xs">
                {t('nav.signIn', language)}
              </Link>
              <Link to="/" className="btn-ghost !text-xs">
                {t('auth.continueGuest', language)}
              </Link>
            </div>
          </div>
        ) : (
          showForm && (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-[var(--color-ink-line)]" noValidate>
              {isMinorBand && minorSignupOn && (
                <div className="tonal p-3.5 text-xs text-[var(--color-ink-soft)] flex items-start gap-2">
                  <Info className="h-4 w-4 text-[var(--color-peacock)] shrink-0 mt-0.5" />
                  <span>{t('signup.minorGuardianNotice', language)}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="signup-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  {t('auth.emailLabel', language)}
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input w-full"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="block text-xs font-semibold text-[var(--color-ink)]">
                  {t('auth.passwordLabel', language)}
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input w-full"
                />
                <p className="text-xs text-[var(--color-ink-mute)]">{t('auth.passwordHint', language)}</p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-nickname" className="block text-xs font-semibold text-[var(--color-ink)]">
                  {t('auth.nicknameLabel', language)}
                </label>
                <input
                  id="signup-nickname"
                  type="text"
                  maxLength={30}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="input w-full"
                />
                <p className="text-xs text-[var(--color-ink-mute)]">{t('auth.nicknameHint', language)}</p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[var(--color-ink-line)]">
                <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[var(--color-ink)]">
                    {t('signup.consentTermsOnly', language)}{' '}
                    <Link to="/terms" className="underline text-[var(--color-peacock)]">
                      {t('footer.termsLink', language)}
                    </Link>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[var(--color-ink)]">
                    {t('signup.consentPrivacyOnly', language)}{' '}
                    <Link to="/privacy" className="underline text-[var(--color-peacock)]">
                      {t('footer.privacyLink', language)}
                    </Link>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiFeaturesAccepted}
                    onChange={(e) => setAiFeaturesAccepted(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[var(--color-ink-soft)]">
                    {t('signup.consentAiLabel', language)}
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dataSyncAccepted}
                    onChange={(e) => setDataSyncAccepted(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[var(--color-ink-soft)]">
                    {t('signup.consentSyncLabel', language)}
                  </span>
                </label>
              </div>

              <CaptchaWidget language={language} onTokenChange={setCaptchaToken} />

              {errorText && (
                <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
                  {errorText}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? t('signup.submittingBtn', language) : t('signup.submitBtn', language)}
                </button>
                <Link to="/login" className="text-xs underline text-[var(--color-peacock)]">
                  {t('signup.haveAccountLink', language)}
                </Link>
              </div>
            </form>
          )
        )}
      </section>
    </div>
  );
}
