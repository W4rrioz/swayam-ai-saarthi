import type { LanguageCode } from '../types/app';
import { getBcp47 } from './i18n';

interface SpeechRecognitionAlternativeLike {
  transcript?: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike | undefined;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSttSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface ListeningCallbacks {
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

/**
 * Starts Web Speech API Speech-to-Text and returns a stop() function.
 */
export function startListening(
  language: LanguageCode,
  callbacks: ListeningCallbacks
): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    callbacks.onError?.('Speech recognition is not supported in this browser.');
    return null;
  }

  const rec = new Ctor();
  rec.lang = getBcp47(language);
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalTranscript = '';

  rec.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (!result) continue;
      const piece = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalTranscript += piece;
      } else {
        interim += piece;
      }
    }
    const combined = (finalTranscript + interim).trim();
    if (combined) {
      callbacks.onPartial?.(combined);
    }
  };

  rec.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') return;
    if (event.error === 'not-allowed') {
      callbacks.onError?.('Microphone access was blocked. Allow it in your browser to talk to Sarthi.');
      return;
    }
    callbacks.onError?.(event.message ?? `Speech recognition error (${event.error}).`);
  };

  rec.onend = () => {
    const cleaned = finalTranscript.trim();
    if (cleaned) {
      callbacks.onFinal(cleaned);
    }
    callbacks.onEnd?.();
  };

  try {
    rec.start();
  } catch {
    callbacks.onError?.('Could not start microphone.');
    return null;
  }

  return () => {
    try {
      rec.stop();
    } catch {
      // ignore
    }
  };
}

export function cleanSpeechText(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickVoiceForLang(bcp47: string): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const lower = bcp47.toLowerCase();
  const base = lower.split('-')[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === lower) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(base)) ??
    null
  );
}

/**
 * Returns true if the device reports a matching speech synthesis voice for `language`,
 * or if the browser has not populated voices yet (empty list).
 */
export function hasVoiceForLanguage(language: LanguageCode): boolean {
  if (!isTtsSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return true;
  return pickVoiceForLang(getBcp47(language)) !== null;
}

/**
 * Reports whether browser voices are populated and whether `language` has a matching voice.
 */
export function getSpeechVoiceStatus(language: LanguageCode): {
  supported: boolean;
  voicesLoaded: boolean;
  hasVoice: boolean;
} {
  if (!isTtsSupported()) {
    return { supported: false, voicesLoaded: false, hasVoice: false };
  }
  const voices = window.speechSynthesis.getVoices();
  const voicesLoaded = voices.length > 0;
  return {
    supported: true,
    voicesLoaded,
    hasVoice: !voicesLoaded || pickVoiceForLang(getBcp47(language)) !== null,
  };
}

export function onVoicesChanged(callback: () => void): () => void {
  if (!isTtsSupported()) return () => {};
  const synth = window.speechSynthesis;
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', callback);
    return () => synth.removeEventListener('voiceschanged', callback);
  }
  return () => {};
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakText(
  text: string,
  language: LanguageCode = 'en',
  options: SpeakOptions = {}
): boolean {
  if (!isTtsSupported()) {
    options.onEnd?.();
    return false;
  }
  const clean = cleanSpeechText(text);
  if (!clean) {
    options.onEnd?.();
    return false;
  }

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const bcp47 = getBcp47(language);
  const voice = pickVoiceForLang(bcp47);
  if (voices.length > 0 && !voice) {
    options.onEnd?.();
    return false;
  }

  synth.cancel();

  const chunks = clean.match(/[^.!?।]+[.!?।]*/g)?.filter((s) => s.trim()) ?? [clean];

  options.onStart?.();
  chunks.forEach((chunk, index) => {
    const utterance = new SpeechSynthesisUtterance(chunk.trim());
    utterance.lang = bcp47;
    if (voice) utterance.voice = voice;
    utterance.rate = options.rate ?? 1;
    utterance.pitch = options.pitch ?? 1;
    if (index === chunks.length - 1) {
      utterance.onend = () => options.onEnd?.();
      utterance.onerror = () => options.onEnd?.();
    }
    synth.speak(utterance);
  });
  return true;
}

/**
 * Announces page transitions or focused UI elements when Voice Guidance is enabled.
 */
export function announcePage(
  text: string,
  language: LanguageCode = 'en',
  enabled = true
): void {
  if (!enabled || !text.trim()) return;
  speakText(text, language, { rate: 1.02 });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('swayam:announce', { detail: { text, language } }));
  }
}
