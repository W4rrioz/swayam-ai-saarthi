import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import { handleAuthCallbackFromUrl } from '../lib/auth';
import { t } from '../lib/i18n';
import { isAccountsEnabled } from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function AuthCallbackPage() {
  const language = useAppLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const accountsOn = isAccountsEnabled();
  const [status, setStatus] = useState<'loading' | 'done' | 'failed'>('loading');

  useEffect(() => {
    if (!accountsOn) return;
    let active = true;

    handleAuthCallbackFromUrl(location.search, location.hash)
      .then((result) => {
        if (!active) return;
        if (!result.ok) {
          setStatus('failed');
          return;
        }
        setStatus('done');
        if (result.isRecovery) {
          navigate('/reset-password?mode=update', { replace: true });
        }
      })
      .catch(() => {
        if (active) setStatus('failed');
      });

    return () => {
      active = false;
    };
  }, [accountsOn, location.search, location.hash, navigate]);

  if (!accountsOn) {
    return <AccountsDisabledCard language={language} />;
  }

  return (
    <div className="container-x py-10 max-w-xl">
      <div className="card p-6 space-y-4">
        <h1 className="section-title !text-2xl">{t('callback.title', language)}</h1>
        {status === 'loading' && (
          <p className="text-sm text-[var(--color-ink-soft)]">{t('callback.title', language)}</p>
        )}
        {status === 'done' && (
          <div role="status" className="space-y-3">
            <p className="text-sm text-[var(--color-ink)] flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[var(--color-emeraldx-500)] shrink-0" />
              <span>{t('callback.done', language)}</span>
            </p>
            <Link to="/account" className="btn-primary inline-flex !text-xs">
              {t('nav.account', language)}
            </Link>
          </div>
        )}
        {status === 'failed' && (
          <div role="alert" className="space-y-3">
            <p className="text-sm text-[var(--color-ink)] flex items-start gap-2">
              <ShieldAlert className="h-5 w-5 text-[var(--color-danger)] shrink-0 mt-0.5" />
              <span>{t('callback.failed', language)}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/login" className="btn-primary inline-flex !text-xs">
                {t('nav.signIn', language)}
              </Link>
              <Link to="/" className="btn-ghost inline-flex !text-xs">
                {t('auth.continueGuest', language)}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
