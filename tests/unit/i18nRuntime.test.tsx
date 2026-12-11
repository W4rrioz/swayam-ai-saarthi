import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import VoiceGuideBar from '../../src/components/VoiceGuideBar';
import { getLanguageMeta, t } from '../../src/lib/i18n';
import { ensureLanguageLoaded } from '../../src/lib/i18nTranslations';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('VoiceGuideBar device voice availability notice', () => {
  let container: HTMLDivElement | null = null;

  beforeAll(async () => {
    await ensureLanguageLoaded('ta');
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
    vi.unstubAllGlobals();
  });

  it('shows a localized notice instead of Read Page Aloud when no voice matches the selected language', async () => {
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ lang: 'en-IN', name: 'India English' }],
      speak: vi.fn(),
      cancel: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <VoiceGuideBar enabled language="ta" pageTitle="முகப்பு" onDisable={vi.fn()} />
      );
    });

    const expectedNotice = t('voice.noDeviceVoice', 'ta', {
      language: getLanguageMeta('ta').native,
    });
    expect(container.textContent).toContain(expectedNotice);
    expect(container.textContent).not.toContain(t('voice.readAloud', 'ta'));

    await act(async () => {
      root.unmount();
    });
  });
});
