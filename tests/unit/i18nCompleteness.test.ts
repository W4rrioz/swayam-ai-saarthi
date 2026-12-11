import { beforeAll, describe, expect, it, vi } from 'vitest';
import { auditUiStrings } from '../../scripts/check-i18n.mjs';
import { LANGUAGE_LABELS, LANGUAGE_SCRIPTS } from '../../shared/prompts';
import { buildSupportMessage } from '../../shared/safety';
import { getBcp47, SUPPORTED_LANGUAGES, t, UI_STRINGS, type UiStringKey } from '../../src/lib/i18n';
import { loadAllExtraTranslations } from '../../src/lib/i18nTranslations';
import { applyPreferencesToDom, loadPreferences } from '../../src/lib/storage';
import { getSpeechVoiceStatus, hasVoiceForLanguage, speakText } from '../../src/lib/voice';

describe('i18n completeness, placeholder parity, and AI language coverage', () => {
  beforeAll(async () => {
    await loadAllExtraTranslations();
  });
  it('supports all 13 Indian languages and maps every code across AI prompts, crisis support, and voice BCP-47', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(13);
    const supportMessages = new Set<string>();
    const bcp47s = new Set<string>();

    for (const lang of SUPPORTED_LANGUAGES) {
      expect(LANGUAGE_LABELS[lang.code]).toBeTruthy();
      expect(LANGUAGE_SCRIPTS[lang.code]).toBeTruthy();
      const msg = buildSupportMessage(lang.code);
      expect(msg).toContain('14416');
      expect(msg).toContain('1098');
      expect(msg).toContain('112');
      supportMessages.add(msg);

      const bcp = getBcp47(lang.code);
      expect(bcp).toMatch(/^[a-z]{2}-IN$/);
      bcp47s.add(bcp);
    }

    expect(supportMessages.size).toBe(13);
    expect(bcp47s.size).toBe(13);
  });

  it('has 100% translation coverage and zero placeholder mismatches across all 13 languages', () => {
    const { perLang } = auditUiStrings();
    expect(Object.keys(perLang)).toHaveLength(13);

    for (const [code, stats] of Object.entries(perLang)) {
      expect(stats.missing, `${code} missing keys`).toEqual([]);
      expect(stats.empty, `${code} empty keys`).toEqual([]);
      expect(stats.identicalToEnglish, `${code} untranslated keys`).toEqual([]);
      expect(stats.placeholderMismatch, `${code} placeholder mismatches`).toEqual([]);
    }
  });

  it('applies documentElement.lang and dir="rtl" only for Urdu', () => {
    const base = loadPreferences();

    applyPreferencesToDom({ ...base, language: 'ur' });
    expect(document.documentElement.lang).toBe('ur');
    expect(document.documentElement.dir).toBe('rtl');

    applyPreferencesToDom({ ...base, language: 'hi' });
    expect(document.documentElement.lang).toBe('hi');
    expect(document.documentElement.dir).toBe('ltr');

    applyPreferencesToDom({ ...base, language: 'ta' });
    expect(document.documentElement.lang).toBe('ta');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('warns in development when a key is unknown or a translation is missing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const unknownResult = t('__missing.test.key__' as UiStringKey, 'en');
      expect(unknownResult).toBe('__missing.test.key__');
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Unknown translation key'));

      const table = UI_STRINGS as Record<string, Record<string, string>>;
      table.__tempTestKey = { en: 'Temporary English', hi: 'अस्थायी हिंदी' };
      try {
        const fallbackText = t('__tempTestKey' as UiStringKey, 'ta');
        expect(fallbackText).toBe('Temporary English');
        expect(warnSpy).toHaveBeenCalledWith(
          expect.stringContaining('Missing translation for key "__tempTestKey" in language "ta"')
        );
      } finally {
        delete table.__tempTestKey;
      }
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('skips speech synthesis instead of reading in the wrong language when no device voice matches', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();

    class FakeUtterance {
      text: string;
      lang = '';
      voice: unknown = null;
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ lang: 'en-US', name: 'English US' }],
      speak: speakMock,
      cancel: cancelMock,
    });

    try {
      expect(hasVoiceForLanguage('ta')).toBe(false);
      expect(getSpeechVoiceStatus('ta')).toEqual({
        supported: true,
        voicesLoaded: true,
        hasVoice: false,
      });

      const started = speakText('வணக்கம்', 'ta');
      expect(started).toBe(false);
      expect(speakMock).not.toHaveBeenCalled();

      expect(hasVoiceForLanguage('en')).toBe(true);
      const startedEn = speakText('Hello student', 'en');
      expect(startedEn).toBe(true);
      expect(speakMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
