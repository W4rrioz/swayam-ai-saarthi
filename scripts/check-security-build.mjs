#!/usr/bin/env node
/**
 * Security checks for built client assets and VITE_ environment exposure:
 * 1. Ensures no server-only variable name is referenced with a `VITE_` prefix anywhere in source.
 * 2. Ensures `SERVICE_ROLE` or server secret variable names never appear inside the built `dist/` bundle.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

export const FORBIDDEN_VITE_ENV_NAMES = [
  'VITE_SUPABASE_SERVICE_ROLE_KEY',
  'VITE_SERVICE_ROLE',
  'VITE_SERVICE_ROLE_KEY',
  'VITE_GEMINI_API_KEY',
  'VITE_RESEND_API_KEY',
  'VITE_UPSTASH_REDIS_REST_TOKEN',
  'VITE_RATE_LIMIT_SALT',
  'VITE_CRON_SECRET',
];

export const FORBIDDEN_DIST_STRINGS = [
  'SERVICE_ROLE',
  'SUPABASE_SERVICE_ROLE_KEY',
  'RESEND_API_KEY',
  'CRON_SECRET',
  'GEMINI_API_KEY',
];

const SOURCE_SCAN_DIRS = ['src', 'shared', 'api'];
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.html', '.json', '.txt', '.webmanifest']);

function walkFiles(dirPath) {
  const out = [];
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

export function scanForExposedViteEnvVars(rootDir = REPO_ROOT) {
  const findings = [];
  const candidateFiles = [
    ...SOURCE_SCAN_DIRS.flatMap((d) => walkFiles(path.join(rootDir, d))),
    path.join(rootDir, 'vite.config.ts'),
    path.join(rootDir, '.env.example'),
  ].filter((f) => fs.existsSync(f));

  for (const filePath of candidateFiles) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const badName of FORBIDDEN_VITE_ENV_NAMES) {
        if (line.includes(badName)) {
          findings.push({ file: relPath, line: idx + 1, match: badName });
        }
      }
    });
  }
  return findings;
}

export function scanDistForForbiddenSecrets(distDir = path.join(REPO_ROOT, 'dist')) {
  const findings = [];
  if (!fs.existsSync(distDir)) {
    return { exists: false, findings };
  }

  for (const filePath of walkFiles(distDir)) {
    const ext = path.extname(filePath).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;
    const relPath = path.relative(distDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    for (const token of FORBIDDEN_DIST_STRINGS) {
      if (content.includes(token)) {
        findings.push({ file: `dist/${relPath}`, match: token });
      }
    }
  }

  return { exists: true, findings };
}

export function runSecurityBuildCheck(options = {}) {
  const rootDir = options.rootDir ?? REPO_ROOT;
  const distDir = options.distDir ?? path.join(rootDir, 'dist');
  const requireDist = Boolean(options.requireDist);

  const viteFindings = scanForExposedViteEnvVars(rootDir);
  const distScan = scanDistForForbiddenSecrets(distDir);

  const missingDist = requireDist && !distScan.exists;
  const ok = !missingDist && viteFindings.length === 0 && distScan.findings.length === 0;

  return {
    ok,
    missingDist,
    viteFindings,
    distExists: distScan.exists,
    distFindings: distScan.findings,
  };
}

const isCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  const requireDist = process.argv.includes('--require-dist');
  const result = runSecurityBuildCheck({ requireDist });

  if (result.missingDist) {
    console.error('dist/ directory not found. Run npm run build before security:check.');
    process.exit(1);
  }
  if (result.viteFindings.length > 0) {
    console.error('Forbidden VITE_-prefixed server variable(s) found:');
    for (const f of result.viteFindings) {
      console.error(`  - ${f.file}:${f.line} (${f.match})`);
    }
    process.exit(1);
  }
  if (result.distFindings.length > 0) {
    console.error('Forbidden server secret token(s) found in built dist/:');
    for (const f of result.distFindings) {
      console.error(`  - ${f.file} (${f.match})`);
    }
    process.exit(1);
  }
  console.log('Security build & env exposure check passed cleanly.');
}
