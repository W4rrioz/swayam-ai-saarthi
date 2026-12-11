import { useEffect, useState } from 'react';
import type { LanguageCode } from '../types/app';
import { loadPreferences } from './storage';

/** Reactive subscriber for the saved UI language preference. */
export function useAppLanguage(): LanguageCode {
  const [lang, setLang] = useState<LanguageCode>(() => loadPreferences().language);

  useEffect(() => {
    const sync = () => setLang(loadPreferences().language);
    window.addEventListener('swayam:storage-updated', sync);
    window.addEventListener('swayam:session-reset', sync);
    return () => {
      window.removeEventListener('swayam:storage-updated', sync);
      window.removeEventListener('swayam:session-reset', sync);
    };
  }, []);

  return lang;
}
