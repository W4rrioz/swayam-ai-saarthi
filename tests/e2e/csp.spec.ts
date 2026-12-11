import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

async function waitForServer(url: string, timeoutMs = 20_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for preview server to bind
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

test.describe('Content-Security-Policy and security headers on vite preview', () => {
  let previewProc: ChildProcess | null = null;

  test.beforeAll(async () => {
    const distIndex = resolve(process.cwd(), 'dist/index.html');
    if (!existsSync(distIndex)) {
      throw new Error('dist/index.html not found; run npm run build before running CSP e2e test.');
    }
    const viteBin = resolve(process.cwd(), 'node_modules/vite/bin/vite.js');
    previewProc = spawn(
      process.execPath,
      [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
      {
        cwd: process.cwd(),
        stdio: 'ignore',
      }
    );
    await waitForServer(PREVIEW_URL);
  });

  test.afterAll(async () => {
    if (previewProc && !previewProc.killed) {
      previewProc.kill();
    }
  });

  test('loads main pages with strict security headers and zero CSP violations', async ({
    browser,
  }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext();
    const page = await context.newPage();

    const violations: Array<{ blockedURI: string; violatedDirective: string; sourceFile: string }> =
      [];
    const consoleCspErrors: string[] = [];

    await page.addInitScript(() => {
      const list = ((window as unknown as { __cspViolations?: unknown[] }).__cspViolations = []);
      document.addEventListener('securitypolicyviolation', (ev) => {
        list.push({
          blockedURI: ev.blockedURI,
          violatedDirective: ev.violatedDirective,
          effectiveDirective: ev.effectiveDirective,
          sourceFile: ev.sourceFile,
        });
      });
    });

    page.on('console', (msg) => {
      const txt = msg.text();
      if (
        msg.type() === 'error' &&
        (/content security policy|content-security-policy|refused to/i.test(txt))
      ) {
        consoleCspErrors.push(txt);
      }
    });

    const routes = [
      '/',
      '/my-class',
      '/courses',
      '/sarthi',
      '/coach',
      '/mentor',
      '/planner',
      '/settings',
      '/help',
      '/privacy',
      '/terms',
      '/about',
    ];

    for (const route of routes) {
      const response = await page.goto(`${PREVIEW_URL}${route}`, { waitUntil: 'domcontentloaded' });
      expect(response).not.toBeNull();
      const headers = response!.headers();
      expect(headers['content-security-policy']).toContain("script-src 'self'");
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toContain('geolocation=()');
      expect(headers['strict-transport-security']).toContain('max-age=31536000');
      expect(headers['cross-origin-opener-policy']).toBe('same-origin');

      await expect(page.locator('#main-content')).toBeVisible();
      const pageViolations = await page.evaluate(
        () =>
          ((window as unknown as { __cspViolations?: typeof violations }).__cspViolations ?? [])
      );
      violations.push(...pageViolations);
    }

    expect(violations).toEqual([]);
    expect(consoleCspErrors).toEqual([]);

    await context.close();
  });
});
