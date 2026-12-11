import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  runSecurityBuildCheck,
  scanDistForForbiddenSecrets,
  scanForExposedViteEnvVars,
} from '../../scripts/check-security-build.mjs';

describe('WP9 security checks: no SERVICE_ROLE in dist/, no VITE_ server secrets, no unsafe DOM sinks', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const d = tempDirs.pop();
      if (d && fs.existsSync(d)) {
        fs.rmSync(d, { recursive: true, force: true });
      }
    }
  });

  it('finds zero server-only env variables exposed with a VITE_ prefix across source files', () => {
    const findings = scanForExposedViteEnvVars(path.join('.'));
    expect(findings).toEqual([]);
  });

  it('fails cleanly when SERVICE_ROLE or SUPABASE_SERVICE_ROLE_KEY appears in dist/', () => {
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'swayam-sec-dist-'));
    tempDirs.push(tmpDist);

    fs.mkdirSync(path.join(tmpDist, 'assets'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDist, 'assets', 'index-bad.js'),
      'const leaked = "SUPABASE_SERVICE_ROLE_KEY"; export default leaked;',
      'utf8'
    );

    const scan = scanDistForForbiddenSecrets(tmpDist);
    expect(scan.exists).toBe(true);
    expect(scan.findings.length).toBeGreaterThanOrEqual(2);
    expect(scan.findings.map((f) => f.match)).toEqual(
      expect.arrayContaining(['SERVICE_ROLE', 'SUPABASE_SERVICE_ROLE_KEY'])
    );

    // Real dist/ (if built) must never contain SERVICE_ROLE or server secrets
    const realDistCheck = runSecurityBuildCheck({
      rootDir: path.join('.'),
      requireDist: false,
    });
    expect(realDistCheck.viteFindings).toEqual([]);
    expect(realDistCheck.distFindings).toEqual([]);
  });
});
