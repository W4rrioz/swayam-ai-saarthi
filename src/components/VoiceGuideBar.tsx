import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Play, Square } from 'lucide-react';
import type { LanguageCode } from '../types/app';
import { getLanguageMeta, t } from '../lib/i18n';
import { hasVoiceForLanguage, isTtsSupported, onVoicesChanged, speakText, stopSpeaking } from '../lib/voice';

interface VoiceGuideBarProps {
  enabled: boolean;
  language: LanguageCode;
  pageTitle: string;
  onDisable: () => void;
}

export default function VoiceGuideBar({
  enabled,
  language,
  pageTitle,
  onDisable,
}: VoiceGuideBarProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpoken, setLastSpoken] = useState<string>('');
  const [, setVoicesTick] = useState(0);

  useEffect(() => {
    return onVoicesChanged(() => setVoicesTick((n) => n + 1));
  }, []);

  useEffect(() => {
    const onAnnounce = (ev: Event) => {
      const detail = (ev as CustomEvent<{ text?: string }>).detail;
      if (detail?.text) {
        setLastSpoken(detail.text);
        setIsSpeaking(true);
        const timer = window.setTimeout(() => setIsSpeaking(false), 3200);
        return () => window.clearTimeout(timer);
      }
    };
    window.addEventListener('swayam:announce', onAnnounce);
    return () => window.removeEventListener('swayam:announce', onAnnounce);
  }, []);

  if (!enabled) return null;

  const langMeta = getLanguageMeta(language);
  const ttsAvailable = isTtsSupported();
  const voiceAvailable = ttsAvailable && hasVoiceForLanguage(language);

  const handleReadPage = () => {
    const mainEl = document.getElementById('main-content');
    const rawText = mainEl?.innerText?.trim() || pageTitle;
    const snippet = rawText.slice(0, 1400);
    setLastSpoken(pageTitle);
    speakText(snippet, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleStop = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  return (
    <div
      role="region"
      aria-label={t('voice.controlsAria', language)}
      className="border-b border-[var(--color-ink-line)] bg-[var(--color-saffron-50)]/85 backdrop-blur-sm"
    >
      <div className="container-x flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-saffron-500)] text-[var(--color-on-accent)]"
            aria-hidden="true"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </span>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-[var(--color-ink)]">{t('voice.onStatus', language)}</span>
            <span className="chip py-0.5 text-[11px]">{langMeta.native}</span>
            {isSpeaking ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--color-saffron-700)] font-medium">
                <span className="voice-bars scale-75" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
                {t('voice.speaking', language)}
              </span>
            ) : lastSpoken ? (
              <span className="hidden sm:inline truncate text-[var(--color-ink-mute)] max-w-[260px]">
                {lastSpoken}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {ttsAvailable ? (
            !voiceAvailable ? (
              <span className="text-[var(--color-ink-mute)]">
                {t('voice.noDeviceVoice', language, { language: langMeta.native })}
              </span>
            ) : isSpeaking ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-3 py-1 text-xs font-semibold text-[var(--color-paper)] cursor-pointer hover:opacity-90"
              >
                <Square className="h-3 w-3 fill-current" />
                {t('common.stop', language)}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReadPage}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-saffron-500)] px-3 py-1 text-xs font-semibold text-[var(--color-on-accent)] cursor-pointer hover:bg-[var(--color-saffron-600)]"
              >
                <Play className="h-3 w-3 fill-current" />
                {t('voice.readAloud', language)}
              </button>
            )
          ) : (
            <span className="text-[var(--color-ink-mute)]">{t('voice.unavailable', language)}</span>
          )}
          <button
            type="button"
            onClick={() => {
              handleStop();
              onDisable();
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--color-ink-line)] bg-[var(--color-paper-light)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] cursor-pointer"
            title={t('voice.muteTitle', language)}
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('voice.muteBtn', language)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
