import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  evaluateLegalCheck,
  findEmptyOwnerFields,
  findPlaceholders,
} from '../../scripts/check-placeholders.mjs';
import {
  buildSecurityMarkdown,
  buildSecurityTxtContent,
  runGenerateSecurityFiles,
} from '../../scripts/generate-security-txt.mjs';
import AiDisclaimer from '../../src/components/AiDisclaimer';
import { OWNER_CONFIG, type OwnerConfig } from '../../src/config/owner';
import { CONSENT_VERSION } from '../../src/lib/consent';
import { STORAGE_KEYS } from '../../src/lib/storage';
import AboutPage from '../../src/pages/AboutPage';
import PrivacyPage, { PRIVACY_LAST_UPDATED } from '../../src/pages/PrivacyPage';
import TermsPage, { TERMS_LAST_UPDATED } from '../../src/pages/TermsPage';

const FILLED_OWNER_FIXTURE: OwnerConfig = {
  ownerName: 'Demo Education Collective',
  grievanceName: 'Asha Verma',
  grievanceEmail: 'grievance@example.org',
  grievanceResponseTime: 'Within 7 working days',
  securityEmail: 'security@example.org',
  productionDomain: 'learn.example.org',
  governingLaw: 'Governed by applicable laws of India.',
};

describe('WP-D legal pages, OWNER_CONFIG, security.txt generation & production gate', () => {
  let container: HTMLDivElement | null = null;
  const tempDirs: string[] = [];

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir && fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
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

  it('renders no {{ or lawyer notes with empty OWNER_CONFIG and shows fallback notices cleanly', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PrivacyPage />
          <TermsPage />
          <AboutPage />
        </MemoryRouter>
      );
    });

    const text = container.textContent ?? '';
    expect(CONSENT_VERSION).toBeGreaterThanOrEqual(2);
    expect(text).toContain(PRIVACY_LAST_UPDATED);
    expect(text).toContain(TERMS_LAST_UPDATED);
    expect(text).toContain('Supabase');
    expect(text).toContain('Mumbai');
    expect(text).toContain('backups');
    expect(text).toContain('365 days');
    expect(text).toContain('pending_guardian');
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(text).toContain(key);
    }
    expect(text).not.toContain('{{');
    expect(text).not.toContain('}}');
    expect(text.toLowerCase()).not.toContain('lawyer');
    expect(text.toLowerCase()).not.toContain('certified compliant');
    expect(text).toContain('will be added here before public launch');
    expect(text).not.toContain('5. Governing Law');
    expect(container.querySelector('a[href="/help"]')).not.toBeNull();
    expect(container.querySelector('a[href="/privacy"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('renders populated OWNER_CONFIG fields on PrivacyPage, TermsPage, and AboutPage', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <PrivacyPage owner={FILLED_OWNER_FIXTURE} />
          <TermsPage owner={FILLED_OWNER_FIXTURE} />
          <AboutPage owner={FILLED_OWNER_FIXTURE} />
        </MemoryRouter>
      );
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Demo Education Collective');
    expect(text).toContain('Asha Verma');
    expect(text).toContain('grievance@example.org');
    expect(text).toContain('Within 7 working days');
    expect(text).toContain('learn.example.org');
    expect(text).toContain('Governed by applicable laws of India.');
    expect(text).toContain('5. Governing Law');
    expect(text).not.toContain('{{');

    await act(async () => {
      root.unmount();
    });
  });

  it('detects placeholders in src/public/scripts, reports empty OWNER_CONFIG, and enforces strict mode only in production', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'swayam-legal-check-'));
    tempDirs.push(tmpRoot);

    fs.mkdirSync(path.join(tmpRoot, 'src', 'config'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'public'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'scripts'), { recursive: true });

    const placeholderToken = ['{{', 'OWNER: test grievance}}'].join('');
    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'sample.ts'),
      `export const x = '${placeholderToken}';\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'config', 'owner.ts'),
      `export const OWNER_CONFIG = { ownerName: '', grievanceName: '', grievanceEmail: '', grievanceResponseTime: '', securityEmail: '', productionDomain: '', governingLaw: '' };\n`,
      'utf8'
    );

    const placeholders = findPlaceholders(tmpRoot);
    expect(placeholders).toHaveLength(1);
    expect(placeholders[0].file).toBe('src/sample.ts');
    expect(placeholders[0].match).toBe(placeholderToken);

    const emptyFields = findEmptyOwnerFields(tmpRoot);
    expect(emptyFields.length).toBe(Object.keys(OWNER_CONFIG).length);

    // Preview / local builds warn only and exit 0
    const previewEval = evaluateLegalCheck({
      rootDir: tmpRoot,
      ifProduction: true,
      env: { VERCEL_ENV: 'preview' },
    });
    expect(previewEval.hasFindings).toBe(true);
    expect(previewEval.shouldFail).toBe(false);
    expect(previewEval.exitCode).toBe(0);

    // Production fails when placeholders or empty OWNER_CONFIG fields exist
    const prodEvalFail = evaluateLegalCheck({
      rootDir: tmpRoot,
      ifProduction: true,
      env: { VERCEL_ENV: 'production' },
    });
    expect(prodEvalFail.shouldFail).toBe(true);
    expect(prodEvalFail.exitCode).toBe(1);

    const ciStrictEval = evaluateLegalCheck({
      rootDir: tmpRoot,
      ifProduction: true,
      env: { CI_STRICT_LEGAL: 'true' },
    });
    expect(ciStrictEval.exitCode).toBe(1);

    // Production succeeds once placeholders are removed and OWNER_CONFIG is filled
    fs.writeFileSync(path.join(tmpRoot, 'src', 'sample.ts'), `export const x = 'ok';\n`, 'utf8');
    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'config', 'owner.ts'),
      `export const OWNER_CONFIG = ${JSON.stringify(FILLED_OWNER_FIXTURE, null, 2)};\n`,
      'utf8'
    );
    const prodPass = evaluateLegalCheck({
      rootDir: tmpRoot,
      ifProduction: true,
      env: { VERCEL_ENV: 'production' },
    });
    expect(prodPass.hasFindings).toBe(false);
    expect(prodPass.exitCode).toBe(0);
  });

  it('skips security.txt generation when OWNER_CONFIG is empty and writes security.txt + SECURITY.md when filled', () => {
    expect(buildSecurityTxtContent(OWNER_CONFIG)).toBeNull();
    expect(buildSecurityMarkdown(OWNER_CONFIG)).not.toContain('{{');
    expect(buildSecurityMarkdown(OWNER_CONFIG)).toContain('before public launch');

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'swayam-sec-gen-'));
    tempDirs.push(tmpRoot);
    fs.mkdirSync(path.join(tmpRoot, 'src', 'config'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'config', 'owner.ts'),
      `export const OWNER_CONFIG = ${JSON.stringify(OWNER_CONFIG, null, 2)};\n`,
      'utf8'
    );

    const skipped = runGenerateSecurityFiles(tmpRoot);
    expect(skipped.written).toBe(false);
    expect(fs.existsSync(path.join(tmpRoot, 'public', '.well-known', 'security.txt'))).toBe(false);

    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'config', 'owner.ts'),
      `export const OWNER_CONFIG = ${JSON.stringify(FILLED_OWNER_FIXTURE, null, 2)};\n`,
      'utf8'
    );
    const generated = runGenerateSecurityFiles(tmpRoot);
    expect(generated.written).toBe(true);
    const secTxt = fs.readFileSync(
      path.join(tmpRoot, 'public', '.well-known', 'security.txt'),
      'utf8'
    );
    expect(secTxt).toContain('Contact: mailto:security@example.org');
    expect(secTxt).toContain('Canonical: https://learn.example.org/.well-known/security.txt');

    const secMd = fs.readFileSync(path.join(tmpRoot, 'SECURITY.md'), 'utf8');
    expect(secMd).toContain('security@example.org');
    expect(secMd).not.toContain('{{');
  });
});
