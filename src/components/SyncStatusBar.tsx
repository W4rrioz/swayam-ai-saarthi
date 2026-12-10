import { useEffect, useState } from 'react';
import { Cloud, CloudOff, AlertCircle, RefreshCw } from 'lucide-react';
import { t } from '../lib/i18n';
import {
  SYNC_CHANGED_EVENT,
  getSyncSnapshot,
  initAccountSyncLifecycle,
  resolveFirstLoginConflict,
  type SyncSnapshot,
} from '../lib/sync';
import { isAccountsEnabled } from '../lib/supabase';
import type { LanguageCode } from '../types/app';

export function SyncStatusChip({ language }: { language: LanguageCode }) {
  const accountsOn = isAccountsEnabled();
  const [snap, setSnap] = useState<SyncSnapshot>(() => getSyncSnapshot());

  useEffect(() => {
    if (!accountsOn) return;
    const onChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<SyncSnapshot>).detail;
      setSnap(detail ?? getSyncSnapshot());
    };
    window.addEventListener(SYNC_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(SYNC_CHANGED_EVENT, onChanged);
  }, [accountsOn]);

  if (!accountsOn || !snap.eligible || snap.status === 'idle') return null;

  const badgeMeta = (() => {
    switch (snap.status) {
      case 'syncing':
        return {
          label: t('sync.statusSyncing', language),
          Icon: RefreshCw,
          cls: 'border-[var(--color-peacock)]/40 text-[var(--color-peacock)]',
        };
      case 'offline':
        return {
          label: t('sync.statusOffline', language),
          Icon: CloudOff,
          cls: 'border-[var(--color-ink-line)] text-[var(--color-ink-soft)]',
        };
      case 'error':
        return {
          label: t('sync.statusError', language),
          Icon: AlertCircle,
          cls: 'border-[var(--color-danger)]/40 text-[var(--color-danger)]',
        };
      default:
        return {
          label: t('sync.statusSynced', language),
          Icon: Cloud,
          cls: 'border-[var(--color-emeraldx-500)]/40 text-[var(--color-emeraldx-500)]',
        };
    }
  })();

  const Icon = badgeMeta.Icon;

  return (
    <span
      data-testid="sync-status-chip"
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold bg-[var(--color-paper)] ${badgeMeta.cls}`}
      aria-live="polite"
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{badgeMeta.label}</span>
    </span>
  );
}

export function FirstLoginSyncBanner({ language }: { language: LanguageCode }) {
  const accountsOn = isAccountsEnabled();
  const [snap, setSnap] = useState<SyncSnapshot>(() => getSyncSnapshot());
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (!accountsOn) return;
    const cleanup = initAccountSyncLifecycle();
    const onChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<SyncSnapshot>).detail;
      setSnap(detail ?? getSyncSnapshot());
    };
    window.addEventListener(SYNC_CHANGED_EVENT, onChanged);
    return () => {
      window.removeEventListener(SYNC_CHANGED_EVENT, onChanged);
      cleanup();
    };
  }, [accountsOn]);

  const conflict = snap.conflict;
  if (!accountsOn || !conflict) return null;

  const choose = async (mode: 'use-local' | 'use-remote' | 'merge') => {
    setResolving(true);
    try {
      await resolveFirstLoginConflict(mode);
    } finally {
      setResolving(false);
    }
  };

  return (
    <section
      role="region"
      aria-label={t('sync.conflictTitle', language)}
      data-testid="first-login-sync-conflict"
      className="container-x mt-4"
    >
      <div className="card p-4 sm:p-5 border-2 border-[var(--color-peacock)]/50 space-y-3">
        <div className="space-y-1">
          <h2 className="type-md">{t('sync.conflictTitle', language)}</h2>
          <p className="text-xs text-[var(--color-ink-soft)]">{t('sync.conflictDesc', language)}</p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
          <div className="tonal p-3 space-y-1">
            <p className="font-semibold text-[var(--color-ink)]">
              {t('sync.deviceCountsLabel', language)}
            </p>
            <p className="text-[var(--color-ink-soft)]">
              {t('sync.countsSummary', language, { ...conflict.localCounts })}
            </p>
          </div>
          <div className="tonal p-3 space-y-1">
            <p className="font-semibold text-[var(--color-ink)]">
              {t('sync.accountCountsLabel', language)}
            </p>
            <p className="text-[var(--color-ink-soft)]">
              {t('sync.countsSummary', language, { ...conflict.remoteCounts })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={resolving}
            onClick={() => void choose('use-local')}
            className="btn-ghost !text-xs"
          >
            {t('sync.choiceUseLocal', language)}
          </button>
          <button
            type="button"
            disabled={resolving}
            onClick={() => void choose('use-remote')}
            className="btn-ghost !text-xs"
          >
            {t('sync.choiceUseRemote', language)}
          </button>
          <button
            type="button"
            disabled={resolving}
            onClick={() => void choose('merge')}
            className="btn-primary !text-xs"
          >
            {t('sync.choiceMerge', language)}
          </button>
        </div>
      </div>
    </section>
  );
}
