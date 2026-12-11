import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  LogOut,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import AccountsDisabledCard from '../components/AccountsDisabledCard';
import { SyncStatusChip } from '../components/SyncStatusBar';
import {
  AUTH_CHANGED_EVENT,
  buildAccountDataExport,
  deleteAccountFromServer,
  getAccountSessionSnapshot,
  setAccountMarksSync,
  signOutAccount,
  updateAccountNickname,
  withdrawAccountConsents,
  type AccountSessionSnapshot,
} from '../lib/auth';
import { t } from '../lib/i18n';
import { isAccountsEnabled, isMinorSignupEnabled } from '../lib/supabase';
import { useAppLanguage } from '../lib/useLanguage';

export default function AccountPage() {
  const language = useAppLanguage();
  const navigate = useNavigate();
  const accountsOn = isAccountsEnabled();
  const minorOn = isMinorSignupEnabled();

  const [snapshot, setSnapshot] = useState<AccountSessionSnapshot | null>(null);
  const [loading, setLoading] = useState(accountsOn);
  const [nicknameInput, setNicknameInput] = useState('');
  const [nicknameSaved, setNicknameSaved] = useState(false);
  const [guardianEmailInput, setGuardianEmailInput] = useState('');
  const [wipeOnSignOut, setWipeOnSignOut] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const refreshSnapshot = useCallback(async () => {
    const snap = await getAccountSessionSnapshot();
    setSnapshot(snap);
    setNicknameInput(snap.profile?.nickname ?? '');
    if (snap.sharedComputer) {
      setWipeOnSignOut(true);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!accountsOn) return;
    let active = true;
    const runFetch = () => {
      getAccountSessionSnapshot()
        .then((snap) => {
          if (!active) return;
          setSnapshot(snap);
          setNicknameInput(snap.profile?.nickname ?? '');
          if (snap.sharedComputer) {
            setWipeOnSignOut(true);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    runFetch();
    window.addEventListener(AUTH_CHANGED_EVENT, runFetch);
    window.addEventListener('swayam:session-reset', runFetch);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, runFetch);
      window.removeEventListener('swayam:session-reset', runFetch);
    };
  }, [accountsOn]);

  if (!accountsOn) {
    return <AccountsDisabledCard language={language} />;
  }

  if (loading) {
    return (
      <div className="container-x py-8 max-w-3xl">
        <div className="card p-6 space-y-2">
          <h1 className="section-title">{t('account.title', language)}</h1>
          <p className="text-sm text-[var(--color-ink-soft)]">{t('common.loading', language)}</p>
        </div>
      </div>
    );
  }

  if (!snapshot?.signedIn) {
    return (
      <div className="container-x py-8 max-w-2xl space-y-6">
        <header className="space-y-2">
          <p className="datum">{t('auth.eyebrow', language)}</p>
          <h1 className="section-title">{t('account.title', language)}</h1>
          <p className="type-lede">{t('account.signedOutPrompt', language)}</p>
        </header>
        <div className="card p-6 flex flex-wrap gap-3">
          <Link to="/login" className="btn-primary">
            {t('nav.signIn', language)}
          </Link>
          <Link to="/signup" className="btn-ghost">
            {t('nav.signUp', language)}
          </Link>
          <Link to="/" className="btn-ghost">
            {t('auth.continueGuest', language)}
          </Link>
        </div>
      </div>
    );
  }

  const profile = snapshot.profile;
  const accountStatusLabel =
    profile?.accountStatus === 'active'
      ? t('account.statusActive', language)
      : profile?.accountStatus === 'suspended'
        ? t('account.statusSuspended', language)
        : t('account.statusPendingGuardian', language);

  const handleSaveNickname = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setNicknameSaved(false);
    setBusyAction('nickname');
    try {
      const saved = await updateAccountNickname(nicknameInput);
      setNicknameInput(saved ?? '');
      setNicknameSaved(true);
      await refreshSnapshot();
    } catch {
      setErrorMessage(t('auth.unavailable', language));
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleMarksSync = async () => {
    if (!profile) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyAction('marks');
    try {
      await setAccountMarksSync(!profile.marksSyncEnabled);
      await refreshSnapshot();
    } catch {
      setErrorMessage(t('auth.unavailable', language));
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadData = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyAction('export');
    try {
      const payload = await buildAccountDataExport();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `swayam-account-data-${new Date().toLocaleDateString('en-CA')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage(t('account.downloadDone', language));
    } catch {
      setErrorMessage(t('auth.unavailable', language));
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOut = async (scope: 'local' | 'global') => {
    setErrorMessage(null);
    setBusyAction('signout');
    try {
      await signOutAccount({
        scope,
        removeDeviceStudyData: snapshot.sharedComputer || wipeOnSignOut,
      });
      navigate('/');
    } finally {
      setBusyAction(null);
    }
  };

  const handleWithdrawConsents = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyAction('withdraw');
    try {
      await withdrawAccountConsents();
      setStatusMessage(t('account.withdrawConsentsDone', language));
      await refreshSnapshot();
    } catch {
      setErrorMessage(t('auth.unavailable', language));
    } finally {
      setBusyAction(null);
    }
  };

  const handleRequestGuardian = async (e: FormEvent) => {
    e.preventDefault();
    if (!snapshot.accessToken) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyAction('guardian');
    try {
      const res = await fetch('/api/guardian/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${snapshot.accessToken}`,
        },
        body: JSON.stringify({ guardianEmail: guardianEmailInput }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setErrorMessage(json?.error ?? t('auth.unavailable', language));
        return;
      }
      setGuardianEmailInput('');
      setStatusMessage(t('guardian.requestSent', language));
    } catch {
      setErrorMessage(t('auth.unavailable', language));
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteAccount = async () => {
    setErrorMessage(null);
    setBusyAction('delete');
    try {
      const res = await deleteAccountFromServer();
      if (!res.ok) {
        setErrorMessage(res.error ?? t('auth.unavailable', language));
        setConfirmDelete(false);
        return;
      }
      navigate('/');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="container-x py-8 max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="datum">{t('auth.eyebrow', language)}</p>
        <h1 className="section-title flex items-center gap-3">
          <User className="h-7 w-7 text-[var(--color-saffron-500)] shrink-0" aria-hidden="true" />
          {t('account.title', language)}
        </h1>
      </header>

      {statusMessage && (
        <div role="status" className="panel p-4 text-sm text-[var(--color-ink)] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[var(--color-emeraldx-500)] shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="panel p-4 border border-[var(--color-danger)]/40 text-sm text-[var(--color-danger)]">
          {errorMessage}
        </div>
      )}

      {/* Profile Overview */}
      <section className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-mute)]">
              {t('account.emailHeading', language)}
            </p>
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              {snapshot.email ?? ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SyncStatusChip language={language} />
            <span className="chip text-xs">
              {snapshot.emailVerified
                ? t('account.emailVerifiedYes', language)
                : t('account.emailVerifiedNo', language)}
            </span>
            {profile && (
              <span className="chip text-xs">
                {t('account.ageBandLabel', language)} {profile.ageBand}
              </span>
            )}
          </div>
        </div>

        <div className="tonal p-3.5 text-xs space-y-1">
          <p className="text-[var(--color-ink)]">
            <span className="font-semibold">{t('account.statusLabel', language)} </span>
            {accountStatusLabel}
          </p>
          {profile?.accountStatus === 'pending_guardian' && (
            <p className="text-[var(--color-ink-soft)] pt-1">
              {t('signup.minorGuardianNotice', language)}
            </p>
          )}
        </div>

        {minorOn && snapshot.emailVerified && profile?.accountStatus === 'pending_guardian' && (
          <form onSubmit={handleRequestGuardian} className="panel p-4 space-y-3">
            <div className="space-y-1">
              <h2 className="type-md !text-sm">{t('guardian.requestHeading', language)}</h2>
              <p className="text-xs text-[var(--color-ink-soft)]">{t('guardian.requestDesc', language)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                required
                aria-label={t('guardian.emailLabel', language)}
                placeholder={t('guardian.emailLabel', language)}
                value={guardianEmailInput}
                onChange={(e) => setGuardianEmailInput(e.target.value)}
                className="input flex-1 min-w-[200px]"
              />
              <button
                type="submit"
                disabled={busyAction === 'guardian'}
                className="btn-primary !text-xs"
              >
                {t('account.guardianRequestBtn', language)}
              </button>
            </div>
          </form>
        )}

        <form onSubmit={handleSaveNickname} className="space-y-2 pt-2 border-t border-[var(--color-ink-line)]">
          <label htmlFor="account-nickname" className="block text-xs font-semibold text-[var(--color-ink)]">
            {t('auth.nicknameLabel', language)}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="account-nickname"
              type="text"
              maxLength={30}
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              className="input flex-1 min-w-[200px]"
            />
            <button
              type="submit"
              disabled={busyAction === 'nickname'}
              className="btn-ghost !text-xs"
            >
              {t('account.saveNicknameBtn', language)}
            </button>
          </div>
          {nicknameSaved && (
            <p role="status" className="text-xs text-[var(--color-emeraldx-500)]">
              {t('account.nicknameSaved', language)}
            </p>
          )}
        </form>
      </section>

      {/* Marks Sync Toggle & Data Export */}
      <section className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 max-w-lg">
            <h2 className="type-md">{t('account.marksSyncHeading', language)}</h2>
            <p className="text-xs text-[var(--color-ink-soft)]">
              {t('account.marksSyncDesc', language)}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(profile?.marksSyncEnabled)}
            disabled={!snapshot.emailVerified || !profile || profile.accountStatus !== 'active' || busyAction === 'marks'}
            onClick={handleToggleMarksSync}
            className="filter-pill disabled:opacity-50"
          >
            {profile?.marksSyncEnabled ? t('common.on', language) : t('common.off', language)}
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--color-ink-line)] flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busyAction === 'export'}
            onClick={handleDownloadData}
            className="btn-ghost !text-xs"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('account.downloadDataBtn', language)}
          </button>
          <button
            type="button"
            disabled={busyAction === 'withdraw'}
            onClick={handleWithdrawConsents}
            className="btn-ghost !text-xs"
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
            {t('account.withdrawConsentsBtn', language)}
          </button>
        </div>
      </section>

      {/* Sign out & Deletion */}
      <section className="card p-5 sm:p-6 space-y-4">
        <h2 className="type-md">{t('account.signOutHeading', language)}</h2>

        {snapshot.sharedComputer ? (
          <p className="text-xs text-[var(--color-ink-soft)]">
            {t('account.sharedWipeNote', language)}
          </p>
        ) : (
          <label className="flex items-start gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={wipeOnSignOut}
              onChange={(e) => setWipeOnSignOut(e.target.checked)}
              className="mt-0.5"
            />
            <span className="text-[var(--color-ink)]">
              {t('account.wipeStudyDataLabel', language)}
            </span>
          </label>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busyAction === 'signout'}
            onClick={() => handleSignOut('local')}
            className="btn-ghost !text-xs"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('account.signOutBtn', language)}
          </button>
          <button
            type="button"
            disabled={busyAction === 'signout'}
            onClick={() => handleSignOut('global')}
            className="btn-ghost !text-xs"
          >
            {t('account.signOutAllBtn', language)}
          </button>
        </div>

        <div className="pt-4 border-t border-[var(--color-ink-line)] space-y-3">
          <div className="space-y-1">
            <h3 className="type-md text-[var(--color-danger)]">{t('account.deleteTitle', language)}</h3>
            <p className="text-xs text-[var(--color-ink-soft)]">{t('account.deleteDesc', language)}</p>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn-ghost !text-xs text-[var(--color-danger)] border-[var(--color-danger)]/40"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t('account.deleteBtn', language)}
            </button>
          ) : (
            <div className="panel p-4 border border-[var(--color-danger)]/40 bg-[var(--color-saffron-50)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-xs text-[var(--color-ink)]">
                <AlertTriangle className="h-4 w-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
                <span>{t('account.deleteDesc', language)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="btn-ghost !text-xs"
                >
                  {t('common.cancel', language)}
                </button>
                <button
                  type="button"
                  disabled={busyAction === 'delete'}
                  onClick={handleDeleteAccount}
                  className="btn-primary !text-xs bg-[var(--color-danger)]"
                >
                  {t('account.deleteConfirmBtn', language)}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
