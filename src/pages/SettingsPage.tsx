import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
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
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
import {
  countLearnerSessionKeys,
  loadPreferences,
  loadProgress,
  resetLearnerSession,
  savePreferences,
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
  const testAbortRef = useRef<AbortController | null>(null);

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
        ? { type: 'ok', text: 'Local Gemini API key saved on this device.' }
        : { type: 'info', text: 'Local Gemini API key cleared.' }
    );
  };

  const handleClearKey = () => {
    setApiKeyInput('');
    updatePref({ geminiApiKeyOptional: '' });
    setKeyStatus({ type: 'info', text: 'Local Gemini API key cleared from this browser.' });
  };

  const handleCancelTest = () => {
    testAbortRef.current?.abort();
    testAbortRef.current = null;
    setTestingKey(false);
    setKeyStatus({ type: 'info', text: 'Connection test cancelled.' });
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
        setKeyStatus({ type: 'info', text: 'Connection test cancelled.' });
        return;
      }
      if (!res.usedFallback) {
        setKeyStatus({
          type: 'ok',
          text: `Live Gemini connection succeeded! Reply: "${res.text.slice(0, 110)}"`,
        });
      } else {
        setKeyStatus({
          type: 'err',
          text: res.error
            ? getFriendlyAiErrorMessage(res.error)
            : 'Could not reach live Gemini with this configuration. Check your key or server GEMINI_API_KEY.',
        });
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setKeyStatus({
        type: 'err',
        text: isAiError(err)
          ? getFriendlyAiErrorMessage(err)
          : 'Connection check failed. Please double-check your API key.',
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
    setProgress(loadProgress());
  };

  return (
    <div className="container-x py-8 space-y-8 max-w-4xl">
      <div className="space-y-2">
        <p className="datum">Preferences &amp; Accessibility</p>
        <h1 className="section-title">Settings</h1>
        <p className="type-lede">
          Customize theme, language, voice guidance, accessibility, and optional Gemini AI key —
          everything is saved locally on this device.
        </p>
      </div>

      {/* Theme Mode */}
      <section className="card p-6 space-y-4">
        <div>
          <p className="datum">Appearance</p>
          <h2 className="type-md mt-0.5">Theme Mode</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              {
                id: 'millennial',
                title: 'Millennial Editorial Paper',
                desc: 'Warm paper ground (#f6f1e7), serif display type, calm contrast for long reading.',
                icon: Sun,
              },
              {
                id: 'genz',
                title: 'Gen Z Dark Poster',
                desc: 'High-energy dark canvas (#0d0f15) with crisp poster shadows and vibrant accents.',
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
                  {active && <span className="chip-accent">Active</span>}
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
          <p className="datum">Multilingual Support</p>
          <h2 className="type-md mt-0.5">Preferred Language</h2>
          <p className="text-xs text-[var(--color-ink-soft)] mt-1">
            Used across navigation labels, Sarthi AI replies, Speech-to-Text, and Voice Guidance.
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
          <p className="datum">Voice &amp; Inclusive Reading</p>
          <h2 className="type-md mt-0.5">Voice Guidance &amp; Accessibility</h2>
        </div>

        <div className="divide-y divide-[var(--color-ink-line)]">
          {/* Voice Guidance */}
          <div className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-lg">
              <p className="text-sm font-semibold flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-[var(--color-saffron-500)]" />
                Voice Guidance &amp; Page Read-Aloud
              </p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                Announces route transitions and shows the Read Page Aloud bar. Browser Speech
                Synthesis: {isTtsSupported() ? 'Supported' : 'Unavailable'} · Microphone STT:{' '}
                {isSttSupported() ? 'Supported' : 'Unavailable'}.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isTtsSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Namaste! Voice guidance is active on Swayam.',
                      prefs.language
                    )
                  }
                  className="btn-ghost py-1.5 px-3 text-xs"
                >
                  Test Voice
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
                {prefs.voiceGuidance ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          {/* High Contrast */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">High Contrast Mode</p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                Sharpens borders and boosts text contrast for outdoor or low-vision screens.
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
              {prefs.highContrast ? 'On' : 'Off'}
            </button>
          </div>

          {/* Dyslexia-Friendly Font */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold flex items-center gap-2">
                <Type className="h-4 w-4 text-[var(--color-peacock)]" />
                Dyslexia-Friendly Typography
              </p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                Increases letter spacing, word spacing, and line height across all pages.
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
              {prefs.dyslexiaFont ? 'On' : 'Off'}
            </button>
          </div>

          {/* Reduced Motion */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold">Reduced Motion</p>
              <p className="text-xs text-[var(--color-ink-soft)]">
                Minimizes animations and transitions across cards and chalkboard steps.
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
              {prefs.reducedMotion ? 'On' : 'Off'}
            </button>
          </div>

          {/* Text Scale */}
          <div className="pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">Text Size Scale</p>
                <p className="text-xs text-[var(--color-ink-soft)]">
                  Adjusts base text size from 90% to 135%.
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
                aria-label="Text size scale"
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
            <p className="datum">Live AI Configuration</p>
            <h2 className="type-md mt-0.5 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[var(--color-saffron-500)]" />
              Gemini API Key (Optional)
            </h2>
            <p className="text-xs text-[var(--color-ink-soft)] mt-1 max-w-xl">
              स्वYAM works out-of-the-box with built-in offline study fallbacks and server-side{' '}
              <code>/api/gemini</code>. You can also save your own Gemini API key locally in this
              browser for direct Gemini 3.5 Flash Lite responses.
            </p>
          </div>

          <span className={aiConfigured ? 'chip-accent' : 'chip'}>
            <Sparkles className="h-3.5 w-3.5" />
            {localKeyPresent
              ? 'Local Key Active'
              : serverKeyPresent
                ? 'Server Key (.env) Active'
                : 'Server / Fallback Mode'}
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] items-center">
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste AIza... Gemini API key (stored only in this browser)"
              aria-label="Gemini API key"
              className="input pr-10 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-mute)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button type="button" onClick={handleSaveKey} className="btn-primary py-2.5 text-xs">
            Save Key
          </button>
          {testingKey ? (
            <button type="button" onClick={handleCancelTest} className="btn-ghost py-2.5 text-xs">
              Cancel Test
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTestKey}
              className="btn-ghost py-2.5 text-xs"
            >
              Test Connection
            </button>
          )}
          {localKeyPresent && (
            <button type="button" onClick={handleClearKey} className="btn-ghost py-2.5 text-xs">
              Clear Key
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
          <p className="datum">Device Storage &amp; Privacy</p>
          <h2 className="type-md mt-0.5">How Your Study Data &amp; AI Requests Work</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              Sent to AI (Google Gemini)
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              Only the question you type (plus up to 6 recent chat turns), selected chapter/skill
              context, Coach marks/goals when generating a plan, or a marksheet photo after your
              session consent. Requests go via <code>/api/gemini</code> to Google Gemini with no
              login or account. Marksheet photos are <strong>never stored</strong> on our server or
              in this browser.
            </p>
          </div>

          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              Stored Locally on This Device
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              Saved in browser <code>localStorage</code>: enrolled courses, completed lessons,
              notes, bookmarks, quiz scores, cached chapter packs, Mistakes Notebook, Coach
              profile/plan, Skill Mentor plans, Planner tasks, Sarthi chat history, Helper count,
              and theme/language/accessibility settings. Marksheet upload consent lives in{' '}
              <code>sessionStorage</code> for the current tab only.
            </p>
          </div>

          <div className="tonal p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-ink)]">
              Personal BYO API Key
            </h3>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
              If you add your own Gemini API key above, it is stored{' '}
              <strong>in this browser only</strong> inside <code>swayam-preferences</code> and is
              never sent to our server. Requests then go directly from your browser to Google
              Gemini. Avoid saving a personal key on shared or cyber-café computers.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--color-ink-line)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="type-md">Reset All Learning Progress</h3>
            <p className="text-xs text-[var(--color-ink-soft)] mt-1">
              Currently storing {countLearnerSessionKeys()} local records ({progress.enrolledCourseSlugs.length}{' '}
              courses, {progress.completedLessonIds.length} completed lessons,{' '}
              {progress.badges.length} badges). Theme, language, and BYO API key stay untouched unless cleared above.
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
              Reset all learning progress
            </button>
          )}
        </div>

        {confirmReset && (
          <div className="rounded-xl border border-[var(--color-danger)]/40 bg-[var(--color-saffron-50)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--color-danger)] mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--color-ink)]">
                  Are you sure you want to clear all learning progress?
                </p>
                <p className="text-xs text-[var(--color-ink-soft)]">
                  This removes enrolled courses, lesson notes, quiz scores, coach plans, mentor
                  progress, planner tasks, and Sarthi chat history from this device.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-ghost py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="btn-primary py-2 text-xs bg-[var(--color-danger)]"
              >
                Yes, Reset Progress
              </button>
            </div>
          </div>
        )}

        {resetDone && (
          <div className="rounded-xl border border-[var(--color-emeraldx-500)]/40 bg-[var(--color-emeraldx-500)]/10 p-3 text-xs flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--color-emeraldx-500)]" />
            All learning progress has been cleared from this device.
          </div>
        )}
      </section>
    </div>
  );
}
