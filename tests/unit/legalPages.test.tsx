import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import AiDisclaimer from '../../src/components/AiDisclaimer';
import { STORAGE_KEYS } from '../../src/lib/storage';
import AboutPage from '../../src/pages/AboutPage';
import PrivacyPage, { PRIVACY_LAST_UPDATED } from '../../src/pages/PrivacyPage';
import TermsPage, { TERMS_LAST_UPDATED } from '../../src/pages/TermsPage';

describe('WP8 legal pages, AiDisclaimer links, and non-overclaiming copy', () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
  });

  it('renders AiDisclaimer with mistake notice plus /terms and /help links', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <AiDisclaimer language="en" />
        </MemoryRouter>
      );
    });

    expect(container.textContent).toContain('AI can make mistakes');
    expect(container.querySelector('a[href="/terms"]')).not.toBeNull();
    expect(container.querySelector('a[href="/help"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('lists every STORAGE_KEY and owner grievance placeholder in PrivacyPage (en & hi)', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PrivacyPage />
        </MemoryRouter>
      );
    });

    const text = container.textContent ?? '';
    expect(text).toContain(PRIVACY_LAST_UPDATED);
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(text).toContain(key);
    }
    expect(text).toContain('{{OWNER: grievance officer name, email, response time}}');
    expect(text).toContain('{{OWNER: parental consent approach, lawyer to advise before 13 May 2027}}');
    expect(text.toLowerCase()).not.toContain('certified compliant');

    await act(async () => {
      root.unmount();
    });
  });

  it('renders TermsPage and AboutPage cleanly with required notices and placeholders', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <TermsPage />
          <AboutPage />
        </MemoryRouter>
      );
    });

    const text = container.textContent ?? '';
    expect(text).toContain(TERMS_LAST_UPDATED);
    expect(text).toContain('{{OWNER: governing law and liability wording, lawyer to draft}}');
    expect(text).toContain('not a substitute');
    expect(text).toContain('independent project');
    expect(container.querySelector('a[href="/help"]')).not.toBeNull();
    expect(container.querySelector('a[href="/privacy"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
