import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import type { AppPreferences, LanguageCode, ThemeMode } from '../types/app';
import {
  askSarthiChat,
  checkServerGeminiConfigured,
  getFriendlyAiErrorMessage,
  hasConfiguredAiKey,
  isAiError,
} from '../lib/ai';
import { SUPPORTED_LANGUAGES, t } from '../lib/i18n';
import {
  MAX_BACKUP_FILE_BYTES,
  applyLearnerBackup,
  countLearnerSessionKeys,
  exportLearnerBackup,
  loadPreferences,
  loadProgress,
  parseLearnerBackup,
  resetLearnerSession,
  savePreferences,
  type LearnerBackupData,
} from '../lib/storage';
import { isSttSupported, isTtsSupported, speakText, stopSpeaking } from '../lib/voice';

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [progress, setProgress] = useState(() => loadProgress());
  const [apiKeyInput, setApiKeyInput] = useState(() => loadPreferences().geminiApiKeyOptional);
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<{ type: 'ok' | 'info' | 'err'; text: string } | null>(
    null
  );
  const [testingKey, setTestingKey] = useState(false);
  const [serverKeyPresent, setServerKeyPresent] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    backup: LearnerBackupData;
    entryCount: number;
  } | null>(null);
  const [backupNotice, setBackupNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const testAbortRef = useRef<AbortController | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    checkServerGeminiConfigured().then((configured) => {
      if (!cancelled) setServerKeyPresent(configured);
    });

    const sync = () => {
      const latest = loadPreferences();
      setPrefs(latest);
      setApiKeyInput(latest.geminiApiKeyOptional);
      setProgress(loadProgress());
    };
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      cancelled = true;
      testAbortRef.current?.abort();
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  const localKeyPresent = Boolean(prefs.geminiApiKeyOptional?.trim());
  const aiConfigured = hasConfiguredAiKey() || serverKeyPresent;

  const updatePref = (patch: Partial<AppPreferences>) => {
    const next = savePreferences(patch);
    setPrefs(next);
  };

  const handleSaveKey = () => {
    const cleaned = apiKeyInput.trim();
    updatePref({ geminiApiKeyOptional: cleaned });
    setKeyStatus(
      cleaned
        ? { type: 'ok', text: t('settings.keySaved', prefs.language) }
        : { type: 'info', text: t('settings.keyCleared', prefs.language) }
    );
  };

  const handleClearKey = () => {
    setApiKeyInput('');
    updatePref({ geminiApiKeyOptional: '' });
    setKeyStatus({ type: 'info', text: t('settings.keyClearedBrowser', prefs.language) });
  };

  const handleCancelTest = () => {
    testAbortRef.current?.abort();
    testAbortRef.current = null;
    setTestingKey(false);
    setKeyStatus({ type: 'info', text: t('settings.testCancelled', prefs.language) });
  };

  const handleTestKey = async () => {
    const cleaned = apiKeyInput.trim();
    if (cleaned !== prefs.geminiApiKeyOptional) {
      updatePref({ geminiApiKeyOptional: cleaned });
    }
    testAbortRef.current?.abort();
    const controller = new AbortController();
    testAbortRef.current = controller;

    setTestingKey(true);
    setKeyStatus(null);
    try {
      const res = await askSarthiChat({
        question: 'Say hello in one short sentence as Sarthi.',
        language: prefs.language,
        signal: controller.signal,
      });
      if (res.cancelled) {
        setKeyStatus({ type: 'info', text: t('settings.testCancelled', prefs.language) });
        return;
      }
      if (!res.usedFallback) {
        setKeyStatus({
          type: 'ok',
          text: t('settings.testSuccess', prefs.language, { reply: res.text.slice(0, 110) }),
        });
      } else {
        setKeyStatus({
          type: 'err',
          text: res.error
            ? getFriendlyAiErrorMessage(res.error)
            : t('settings.testFailedReach', prefs.language),
        });
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setKeyStatus({
        type: 'err',
        text: isAiError(err)
          ? getFriendlyAiErrorMessage(err)
          : t('settings.testFailedCheck', prefs.language),
      });
    } finally {
      if (testAbortRef.current === controller) {
        testAbortRef.current = null;
        setTestingKey(false);
      }
    }
  };

  const handleResetProgress = () => {
    resetLearnerSession();
    setConfirmReset(false);
    setResetDone(true);
    setPendingImport(null);
    setBackupNotice(null);
    setProgress(loadProgress());
  };

  const handleExportProgress = () => {
    const backup = exportLearnerBackup();
    const count = Object.keys(backup.data).length;
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `swayam-progress-${new Date().toLocaleDateString('en-CA')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice({
      type: 'ok',
      text: t('settings.exportDone', prefs.language, { count }),
    });
  };

  const handleSelectImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPendingImport(null);
    setResetDone(false);

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setBackupNotice({ type: 'err', text: t('settings.importErrTooLarge', prefs.language) });
      return;
    }

    try {
      const rawText = await file.text();
      const parsed = parseLearnerBackup(rawText);
      if (!parsed.ok) {
        const msgMap = {
          TOO_LARGE: t('settings.importErrTooLarge', prefs.language),
          INVALID_JSON: t('settings.importErrInvalidJson', prefs.language),
          INVALID_FORMAT: t('settings.importErrFormat', prefs.language),
          UNSUPPORTED_VERSION: t('settings.importErrVersion', prefs.language),
          NO_VALID_DATA: t('settings.importErrNoData', prefs.language),
          INVALID_ENTRY: t('settings.importErrEntry', prefs.language, {
            key: parsed.detail ?? '',
          }),
        } as const;
        setBackupNotice({ type: 'err', text: msgMap[parsed.errorCode] });
        return;
      }

      setBackupNotice(null);
      setPendingImport({ backup: parsed.backup, entryCount: parsed.entryCount });
    } catch {
      setBackupNotice({ type: 'err', text: t('settings.importErrInvalidJson', prefs.language) });
    }
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    const written = applyLearnerBackup(pendingImport.backup);
    setPendingImport(null);
    setProgress(loadProgress());
    setBackupNotice({
      type: 'ok',
      text: t('settings.importDone', prefs.language, { count: written }),
    });
  };

  const lang = prefs.language;

  return (
    <div className="container-x py-8 space-y-8 max-w-4xl">
      <div className="space-y-2">
        <p className="datum">{t('settings.eyebrow', lang)}</p>
        <h1 className="section-title">{t('settings.title', lang)}</h1>
        <p className="type-lede">{t('settings.subtitle', lang)}</p>
      </div>

      {/* Theme Mode */}
      <section className="card p-6 space-y-4">
        <div>
          <p className="datum">{t('settings.appearance', lang)}</p>
          <h2 className="type-md mt-0.5">{t('settings.themeMode', lang)}</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              {
                id: 'millennial',
                title: t('settings.theme.millennial.title', lang),
                desc: t('settings.theme.millennial.desc', lang),
                icon: Sun,
              },
              {
                id: 'genz',
                title: t('settings.theme.genz.title', lang),
                desc: t('settings.theme.genz.desc', lang),
                icon: Moon,
              },
            ] as Array<{ id: ThemeMode; title: string; desc: string; icon: typeof Sun }>
          ).map((mode) => {
            const Icon = mode.icon;
            const active = prefs.themeMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => updatePref({ themeMode: mode.id })}
                aria-pressed={active}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-50)]/70 ring-2 ring-[var(--color-saffron-500)]/25'
                    : 'border-[var(--color-ink-line)] bg-[var(--color-paper)] hover:border-[var(--color-saffron-300)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-[var(--color-ink)]">
                    <Icon className="h-4 w-4 text-[var(--color-saffron-500)]" />
                    {mode.title}
                  </span>
                  {active && <span className="chip-accent">{t('common.active', lang)}</span>}
                </div>
                <p className="mt-1.5 text-xs text-[var(--color-ink-soft)]">{mode.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language Picker */}
      <section className="card p-6 space-y-4">
        <div>
          <p className="datum">{t('settings.multilingual', lang)}</p>
          <h2 className="type-md mt-0.5">{t('settings.preferredLanguage', lang)}</h2>
          <p className="text-xs text-[var(--color-ink-soft)] mt-1">
            {t('settings.preferredLanguageDesc', lang)}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {SUPPORTED_LANGUAGES.map((l) => {
            const active = prefs.language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => updatePref({ language: l.code as LanguageCode })}
                aria-pressed={active}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-saffron-500)] bg-[var(--color-saffron-50)] font-semibold'
                    : 'border-[var(--color-ink-line)] bg-[var(--color-paper)] hover:border-[var(--color-saffron-300)]'
                }`}
              >
                <p className="text-sm text-[var(--color-ink)]">{l.native}</p>
                <p className="text-[11px] text-[var(--color-ink-mute)]">{l.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice Guidance & Accessibility */}
      <section className="card p-6 space-y-5">
        <div>
          <p className="datum">{t('settings.voiceEyebrow', lang)}</p>
          <h2 className="type-md mt-0.5">{t('settings.voiceTitle', lang)}</h2>
        </div>

        <div className="divide-y divide-[var(--color-ink-line)]">
          {/* Voice Guidance */}
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-lg">
              <p className="text-sm font-semibold flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-[var(--color-saffron-500)]" />
                {t('settings.voiceToggleTitle', lang)}
              </p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {t('settings.voiceToggleDesc', lang, {
                  tts: isTtsSupported() ? t('common.supported', lang) : t('common.unavailable', lang),
                  stt: isSttSupported() ? t('common.supported', lang) : t('common.unavailable', lang),
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isTtsSupported() && (
                <button
                  type="button"
                  onClick={() => speakText(t('settings.testVoicePhrase', lang), lang)}
                  className="btn-ghost py-1.5 px-3 text-xs"
                >
                  {t('settings.testVoice', lang)}
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={prefs.voiceGuidance}
                onClick={() => {
                  if (prefs.voiceGuidance) stopSpeaking();
                  updatePref({ voiceGuidance: !prefs.voiceGuidance });
                }}
                className="filter-pill"
                aria-pressed={prefs.voiceGuidance}
              >
                {prefs.voiceGuidance ? t('common.enabled', lang) : t('common.disabled', lang)}
              </button>
            </div>
          </div>

          {/* High Contrast */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">{t('settings.highContrastTitle', lang)}</p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {t('settings.highContrastDesc', lang)}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.highContrast}
              aria-pressed={prefs.highContrast}
              onClick={() => updatePref({ highContrast: !prefs.highContrast })}
              className="filter-pill"
            >
              {prefs.highContrast ? t('common.on', lang) : t('common.off', lang)}
            </button>
          </div>

          {/* Dyslexia-Friendly Font */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold flex items-center gap-2">
                <Type className="h-4 w-4 text-[var(--color-peacock)]" />
                {t('settings.dyslexiaTitle', lang)}
              </p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {t('settings.dyslexiaDesc', lang)}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.dyslexiaFont}
              aria-pressed={prefs.dyslexiaFont}
              onClick={() => updatePref({ dyslexiaFont: !prefs.dyslexiaFont })}
              className="filter-pill"
            >
              {prefs.dyslexiaFont ? t('common.on', lang) : t('common.off', lang)}
            </button>
          </div>

          {/* Reduced Motion */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">{t('settings.reducedMotionTitle', lang)}</p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                {t('settings.reducedMotionDesc', lang)}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.reducedMotion}
              aria-pressed={prefs.reducedMotion}
              onClick={() => updatePref({ reducedMotion: !prefs.reducedMotion })}
              className="filter-pill"
            >
              {prefs.reducedMotion ? t('common.on', lang) : t('common.off', lang)}
            </button>
          </div>

          {/* Text Scale */}
          <div className="pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{t('settings.textScaleTitle', lang)}</p>
                <p className="text-xs text-[var(--color-ink-soft)]">
                  {t('settings.textScaleDesc', lang)}
                </p>
              </div>
              <span className="chip-accent">{Math.round(prefs.textScale * 100)}%</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="range"
                min={0.9}
                max={1.35}
                step={0.05}
                value={prefs.textScale}
                onChange={(e) => updatePref({ textScale: Number(e.target.value) })}
                aria-label={t('settings.textScaleAria', lang)}
                className="flex-1 min-w-[180px] accent-[var(--color-saffron-500)] cursor-pointer"
              />
              <div className="flex gap-1.5">
                {[0.9, 1, 1.15, 1.3].map((scale) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => updatePref({ textScale: scale })}
                    className="chip cursor-pointer hover:border-[var(--color-saffron-400)]"
                  >
                    {Math.round(scale * 100)}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gemini API Key Configuration */}
      <section className="card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="datum">{t('settings.aiEyebrow', lang)}</p>
            <h2 className="type-md mt-0.5 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[var(--color-saffron-500)]" />
              {t('settings.aiTitle', lang)}
            </h2>
            <p className="text-xs text-[var(--color-ink-soft)] mt-1 max-w-xl">
              {t('settings.aiDescPre', lang)} <code>/api/gemini</code>
              {t('settings.aiDescPost', lang)}
            </p>
          </div>

          <span className={aiConfigured ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {localKeyPresent
              ? t('settings.localKeyActive', lang)
              : serverKeyPresent
                ? t('settings.serverKeyActive', lang)
                : t('settings.serverFallbackMode', lang)}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] items-center">
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={t('settings.apiKeyPlaceholder', lang)}
              aria-label={t('settings.apiKeyAria', lang)}
              className="input pr-10 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? t('settings.hideKeyAria', lang) : t('settings.showKeyAria', lang)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button type="button" onClick={handleSaveKey} className="btn-primary py-2.5 text-xs">
            {t('settings.saveKey', lang)}
          </button>
          {testingKey ? (
            <button type="button" onClick={handleCancelTest} className="btn-ghost py-2.5 text-xs">
              {t('settings.cancelTest', lang)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTestKey}
              className="btn-ghost py-2.5 text-xs"
            >
              {t('settings.testConnection', lang)}
            </button>
          )}
          {localKeyPresent && (
            <button type="button" onClick={handleClearKey} className="btn-ghost py-2.5 text-xs">
              {t('settings.clearKey', lang)}
            </button>
          )}
        </div>

        {keyStatus && (
          <p
            className={`text-xs rounded-xl border p-3 ${
              keyStatus.type === 'ok'
                ? 'border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10 text-[var(--color-ink)]'
                : keyStatus.type === 'err'
                  ? 'border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 text-[var(--color-ink)]'
                  : 'border-[var(--color-ink-line)] bg-[var(--color-paper-dim)] text-[var(--color-ink-soft)]'
            }`}
          >
            {keyStatus.text}
          </p>
        )}
      </section>

      {/* Device Storage & Privacy */}
      <section className="card p-6 space-y-5">
        <div>
          <p className="datum">{t('settings.privacyEyebrow', lang)}</p>
          <h2 className="type-md mt-0.5">{t('settings.privacyTitle', lang)}</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              {t('settings.sentToAiTitle', lang)}
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              {t('settings.sentToAiPart1', lang)} <code>/api/gemini</code>{' '}
              {t('settings.sentToAiPart2', lang)}{' '}
              <strong>{t('settings.sentToAiBold', lang)}</strong>
              {t('settings.sentToAiPart3', lang)}
            </p>
          </div>

          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              {t('settings.storedLocallyTitle', lang)}
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              {t('settings.storedLocallyPart1', lang)} <code>localStorage</code>
              {t('settings.storedLocallyPart2', lang)} <code>sessionStorage</code>{' '}
              {t('settings.storedLocallyPart3', lang)}
            </p>
          </div>

          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              {t('settings.byoKeyTitle', lang)}
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              {t('settings.byoKeyPart1', lang)}{' '}
              <strong>{t('settings.byoKeyBold', lang)}</strong> {t('settings.byoKeyPart2', lang)}{' '}
              <code>swayam-preferences</code> {t('settings.byoKeyPart3', lang)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--color-ink-line)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="type-md">{t('settings.backupHeading', lang)}</h3>
              <p className="text-xs text-[var(--color-ink-soft)] mt-1 max-w-xl">
                {t('settings.backupDesc', lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportProgress}
                className="btn-ghost py-2 text-xs"
              >
                <Download className="h-4 w-4" />
                {t('settings.exportBtn', lang)}
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="btn-ghost py-2 text-xs"
              >
                <Upload className="h-4 w-4" />
                {t('settings.importBtn', lang)}
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleSelectImportFile}
                aria-label={t('settings.importBtn', lang)}
                className="sr-only"
              />
            </div>
          </div>

          {pendingImport && (
            <div className="rounded-xl border border-[var(--color-saffron-400)] bg-[var(--color-saffron-50)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-saffron-600)] mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">
                    {t('settings.importConfirmTitle', lang)}
                  </p>
                  <p className="text-xs text-[var(--color-ink-soft)]">
                    {t('settings.importConfirmDesc', lang, {
                      count: pendingImport.entryCount,
                      version: pendingImport.backup.schemaVersion,
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingImport(null)}
                  className="btn-ghost py-2 text-xs"
                >
                  {t('common.cancel', lang)}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="btn-primary py-2 text-xs"
                >
                  {t('settings.importConfirmBtn', lang)}
                </button>
              </div>
            </div>
          )}

          {backupNotice && (
            <div
              className={`rounded-xl border p-3 text-xs flex items-center gap-2 ${
                backupNotice.type === 'ok'
                  ? 'border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10'
                  : 'border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10'
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  backupNotice.type === 'ok'
                    ? 'text-[var(--color-emeraldx-500)]'
                    : 'text-[var(--color-danger)]'
                }`}
              />
              <span>{backupNotice.text}</span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--color-ink-line)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="type-md">{t('settings.resetHeading', lang)}</h3>
            <p className="text-xs text-[var(--color-ink-soft)] mt-1">
              {t('settings.resetStats', lang, {
                records: countLearnerSessionKeys(),
                courses: progress.enrolledCourseSlugs.length,
                lessons: progress.completedLessonIds.length,
                badges: progress.badges.length,
              })}
            </p>
          </div>

          {!confirmReset && (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setResetDone(false);
              }}
              className="btn-ghost text-[var(--color-danger)] border-[var(--color-danger)]/40"
            >
              <RotateCcw className="h-4 w-4" />
              {t('settings.resetButton', lang)}
            </button>
          )}
        </div>

        {confirmReset && (
          <div className="rounded-xl border border-[var(--color-danger)]/40 bg-[var(--color-saffron-50)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-danger)] mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--color-ink)]">
                  {t('settings.resetConfirmTitle', lang)}
                </p>
                <p className="text-xs text-[var(--color-ink-soft)]">
                  {t('settings.resetConfirmDesc', lang)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-ghost py-2 text-xs"
              >
                {t('common.cancel', lang)}
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="btn-primary py-2 text-xs bg-[var(--color-danger)]"
              >
                {t('settings.resetConfirmBtn', lang)}
              </button>
            </div>
          </div>
        )}

        {resetDone && (
          <div className="rounded-xl border border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10 p-3 text-xs flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--color-emeraldx-500)]" />
            {t('settings.resetDone', lang)}
          </div>
        )}
      </section>
    </div>
  );
}
