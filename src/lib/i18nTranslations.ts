import type { LanguageCode } from '../types/app';

/**
 * Dynamically loaded UI translation tables for non-English, non-Hindi languages.
 * English and Hindi live inline in `UI_STRINGS` (`src/lib/i18n.ts`) so the initial
 * JS bundle stays small for low-bandwidth users while each additional language
 * loads on demand (and gets runtime-cached by the service worker).
 */
export const EXTRA_TRANSLATIONS: Partial<Record<LanguageCode, Record<string, string>>> = {};

const loadedLanguages = new Set<LanguageCode>(['en', 'hi']);
const inFlightLoads = new Map<LanguageCode, Promise<void>>();

const LANGUAGE_LOADERS: Partial<Record<LanguageCode, () => Promise<Record<string, string>>>> = {
  bn: async () => {
    const [{ bnPart1 }, { bnPart2 }] = await Promise.all([
      import('./i18n/bn-1.ts'),
      import('./i18n/bn-2.ts'),
    ]);
    return { ...bnPart1, ...bnPart2 };
  },
  mr: async () => {
    const [{ mrPart1 }, { mrPart2 }] = await Promise.all([
      import('./i18n/mr-1.ts'),
      import('./i18n/mr-2.ts'),
    ]);
    return { ...mrPart1, ...mrPart2 };
  },
  te: async () => {
    const [{ tePart1 }, { tePart2 }] = await Promise.all([
      import('./i18n/te-1.ts'),
      import('./i18n/te-2.ts'),
    ]);
    return { ...tePart1, ...tePart2 };
  },
  ta: async () => {
    const [{ taPart1 }, { taPart2 }] = await Promise.all([
      import('./i18n/ta-1.ts'),
      import('./i18n/ta-2.ts'),
    ]);
    return { ...taPart1, ...taPart2 };
  },
  gu: async () => {
    const [{ guPart1 }, { guPart2 }] = await Promise.all([
      import('./i18n/gu-1.ts'),
      import('./i18n/gu-2.ts'),
    ]);
    return { ...guPart1, ...guPart2 };
  },
  kn: async () => {
    const [{ knPart1 }, { knPart2 }] = await Promise.all([
      import('./i18n/kn-1.ts'),
      import('./i18n/kn-2.ts'),
    ]);
    return { ...knPart1, ...knPart2 };
  },
  ml: async () => {
    const [{ mlPart1 }, { mlPart2 }] = await Promise.all([
      import('./i18n/ml-1.ts'),
      import('./i18n/ml-2.ts'),
    ]);
    return { ...mlPart1, ...mlPart2 };
  },
  pa: async () => {
    const [{ paPart1 }, { paPart2 }] = await Promise.all([
      import('./i18n/pa-1.ts'),
      import('./i18n/pa-2.ts'),
    ]);
    return { ...paPart1, ...paPart2 };
  },
  or: async () => {
    const [{ orPart1 }, { orPart2 }] = await Promise.all([
      import('./i18n/or-1.ts'),
      import('./i18n/or-2.ts'),
    ]);
    return { ...orPart1, ...orPart2 };
  },
  as: async () => {
    const [{ asPart1 }, { asPart2 }] = await Promise.all([
      import('./i18n/as-1.ts'),
      import('./i18n/as-2.ts'),
    ]);
    return { ...asPart1, ...asPart2 };
  },
  ur: async () => {
    const [{ urPart1 }, { urPart2 }] = await Promise.all([
      import('./i18n/ur-1.ts'),
      import('./i18n/ur-2.ts'),
    ]);
    return { ...urPart1, ...urPart2 };
  },
};

export function hasLanguageLoaded(lang: LanguageCode): boolean {
  return loadedLanguages.has(lang);
}

export async function ensureLanguageLoaded(lang: LanguageCode): Promise<void> {
  if (loadedLanguages.has(lang)) return;
  const loader = LANGUAGE_LOADERS[lang];
  if (!loader) {
    loadedLanguages.add(lang);
    return;
  }
  const existing = inFlightLoads.get(lang);
  if (existing) return existing;

  const task = loader()
    .then((dict) => {
      EXTRA_TRANSLATIONS[lang] = dict;
      loadedLanguages.add(lang);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('swayam:i18n-loaded', { detail: { lang } }));
      }
    })
    .finally(() => {
      inFlightLoads.delete(lang);
    });

  inFlightLoads.set(lang, task);
  return task;
}

export async function loadAllExtraTranslations(): Promise<void> {
  const langs = Object.keys(LANGUAGE_LOADERS) as LanguageCode[];
  await Promise.all(langs.map((lang) => ensureLanguageLoaded(lang)));
}
