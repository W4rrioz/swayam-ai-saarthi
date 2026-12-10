#!/usr/bin/env node
/**
 * Scans src/, public/, and scripts/ for owner placeholder tokens and inspects
 * OWNER_CONFIG in src/config/owner.ts for empty required pre-launch fields.
 *
 * Flags:
 *   --if-production  Exits 1 only when VERCEL_ENV=production or CI_STRICT_LEGAL=true
 *                    and any placeholder or empty OWNER_CONFIG field is found; warns and exits 0 otherwise.
 *   --strict         Always exits 1 when any placeholder or empty OWNER_CONFIG field is found.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT_DIR = path.resolve(SCRIPT_DIR, '..');

// Built dynamically so this pattern file never flags itself when scanning scripts/.
const OPEN_OWNER_PREFIX = '{' + '{OWNER:';
export const PLACEHOLDER_RE = new RegExp(`\\{\\{OWNER:[^}]*\\}\\}`, 'g');

export const SCAN_DIRS = ['src', 'public', 'scripts'];
export const REQUIRED_OWNER_FIELDS = [
  'ownerName',
  'grievanceName',
  'grievanceEmail',
  'grievanceResponseTime',
  'securityEmail',
  'productionDomain',
  'governingLaw',
];

function collectFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function findPlaceholdersInText(text, relPath) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    const matches = lineText.match(PLACEHOLDER_RE);
    if (matches) {
      for (const m of matches) {
        findings.push({ file: relPath, line: idx + 1, match: m });
      }
    }
  });
  return findings;
}

export function findPlaceholders(rootDir = REPO_ROOT_DIR, options = {}) {
  const dirs = options.dirs ?? SCAN_DIRS;
  const filesToScan = dirs.flatMap((dir) => collectFiles(path.join(rootDir, dir)));
  const findings = [];

  for (const filePath of filesToScan) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes(OPEN_OWNER_PREFIX)) continue;
    findings.push(...findPlaceholdersInText(content, relPath));
  }

  return findings;
}

export function parseOwnerConfigFromText(source) {
  const result = {};
  for (const field of REQUIRED_OWNER_FIELDS) {
    const re = new RegExp(
      `(?:^|[^A-Za-z0-9_$])['"]?${field}['"]?\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`
    );
    const match = source.match(re);
    if (match) {
      result[field] = match[2]
        .replace(/\\'/g, "'")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .trim();
    } else {
      result[field] = '';
    }
  }
  return result;
}

export function loadOwnerConfig(rootDir = REPO_ROOT_DIR) {
  const ownerPath = path.join(rootDir, 'src', 'config', 'owner.ts');
  if (!fs.existsSync(ownerPath)) {
    return Object.fromEntries(REQUIRED_OWNER_FIELDS.map((f) => [f, '']));
  }
  const source = fs.readFileSync(ownerPath, 'utf8');
  return parseOwnerConfigFromText(source);
}

export function findEmptyOwnerFields(rootDir = REPO_ROOT_DIR) {
  const cfg = loadOwnerConfig(rootDir);
  return REQUIRED_OWNER_FIELDS.filter((field) => !cfg[field] || !cfg[field].trim());
}

export function evaluateLegalCheck(options = {}) {
  const rootDir = options.rootDir ?? REPO_ROOT_DIR;
  const env = options.env ?? process.env;
  const strict = Boolean(options.strict);
  const ifProduction = Boolean(options.ifProduction);

  const placeholders = findPlaceholders(rootDir, options);
  const emptyOwnerFields = findEmptyOwnerFields(rootDir);
  const isProdEnv = env?.VERCEL_ENV === 'production' || env?.CI_STRICT_LEGAL === 'true';
  const hasFindings = placeholders.length > 0 || emptyOwnerFields.length > 0;
  const shouldFail = Boolean((strict || (ifProduction && isProdEnv)) && hasFindings);

  return {
    placeholders,
    emptyOwnerFields,
    isProdEnv,
    hasFindings,
    shouldFail,
    exitCode: shouldFail ? 1 : 0,
  };
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliMain) {
  const strict = process.argv.includes('--strict');
  const ifProduction = process.argv.includes('--if-production');
  const result = evaluateLegalCheck({ strict, ifProduction });

  if (!result.hasFindings) {
    console.log('Legal check passed: no owner placeholders or empty OWNER_CONFIG fields found.');
    process.exit(0);
  }

  const logFn = result.shouldFail ? console.error : console.warn;

  if (result.placeholders.length > 0) {
    logFn(`Found ${result.placeholders.length} owner placeholder(s) in scanned paths:`);
    for (const item of result.placeholders) {
      logFn(`- ${item.file}:${item.line} -> ${item.match}`);
    }
  }

  if (result.emptyOwnerFields.length > 0) {
    logFn(
      `Found ${result.emptyOwnerFields.length} empty OWNER_CONFIG field(s) in src/config/owner.ts: ${result.emptyOwnerFields.join(', ')}`
    );
  }

  if (result.shouldFail) {
    console.error(
      'Production legal check failed: fill src/config/owner.ts and resolve placeholders before deploying.'
    );
  } else {
    console.warn(
      'Preview/local build warning: fill src/config/owner.ts before a production launch.'
    );
  }

  process.exit(result.exitCode);
}
