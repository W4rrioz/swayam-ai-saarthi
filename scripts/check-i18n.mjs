#!/usr/bin/env node
/**
 * Audits i18n completeness, placeholder parity, and hardcoded user-visible English in src/.
 * Excludes src/data/** by design.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTED_LANGUAGES, UI_STRINGS } from '../src/lib/i18n.ts';
import { EXTRA_TRANSLATIONS, loadAllExtraTranslations } from '../src/lib/i18nTranslations.ts';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

/**
 * Terms that may legitimately match English verbatim in other languages.
 */
export const IDENTICAL_ALLOWLIST = new Set([
  'स्वYAM',
  'Sarthi',
  'Gemini AI',
  'AI',
  'PDF',
  'JSON',
  'URL',
  'OTP',
  'NCERT',
  'CBSE',
  'IT',
  'OK',
  'EV',
  'AC/DC',
  'LED',
  '100%',
  'Class 8–12',
  'Tele-MANAS',
  '14416',
  '1098',
  '112',
]);

function isAllowlistedIdentical(enText) {
  const trimmed = String(enText).trim();
  if (!trimmed) return true;
  if (IDENTICAL_ALLOWLIST.has(trimmed)) return true;
  // Pure numbers, punctuation, or symbols (e.g. "—", "8–12", "100%")
  if (!/[A-Za-z]/.test(trimmed)) return true;
  // Pure placeholder like "{count}" or "{{count}}"
  if (/^(\{\{?[A-Za-z0-9_]+\}\}?|\s)+$/.test(trimmed)) return true;
  return false;
}

export function extractPlaceholders(text) {
  const matches = new Set();
  const re = /\{\{([A-Za-z0-9_]+)\}\}|\{([A-Za-z0-9_]+)\}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    matches.add(m[1] ?? m[2]);
  }
  return Array.from(matches).sort();
}

export function auditUiStrings() {
  const keys = Object.keys(UI_STRINGS);
  const langCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
  const perLang = {};

  for (const code of langCodes) {
    perLang[code] = {
      totalKeys: keys.length,
      missing: [],
      empty: [],
      identicalToEnglish: [],
      placeholderMismatch: [],
    };
  }

  for (const key of keys) {
    const entry = UI_STRINGS[key];
    const enVal = typeof entry.en === 'string' ? entry.en : '';
    const enPlaceholders = extractPlaceholders(enVal);

    for (const code of langCodes) {
      const val = EXTRA_TRANSLATIONS[code]?.[key] ?? entry[code];
      if (val === undefined || val === null) {
        perLang[code].missing.push(key);
        continue;
      }
      if (typeof val !== 'string' || val.trim().length === 0) {
        perLang[code].empty.push(key);
        continue;
      }
      if (code !== 'en' && val.trim() === enVal.trim() && !isAllowlistedIdentical(enVal)) {
        perLang[code].identicalToEnglish.push(key);
      }
      if (code !== 'en') {
        const langPlaceholders = extractPlaceholders(val);
        if (JSON.stringify(langPlaceholders) !== JSON.stringify(enPlaceholders)) {
          perLang[code].placeholderMismatch.push({
            key,
            expected: enPlaceholders,
            actual: langPlaceholders,
          });
        }
      }
    }
  }

  return { totalKeys: keys.length, perLang };
}

function walkTsxFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'data' || entry.name === 'node_modules') continue;
      out.push(...walkTsxFiles(full));
    } else if (entry.isFile() && /\.(tsx|ts)$/.test(entry.name) && !entry.name.endsWith('.test.ts') && !entry.name.endsWith('.test.tsx')) {
      out.push(full);
    }
  }
  return out;
}

export function scanHardcodedEnglish(srcDir = path.join(REPO_ROOT, 'src')) {
  const files = walkTsxFiles(srcDir);
  const findings = [];
  const attrRe = /\b(aria-label|placeholder|title|alt)=["']([^"'{][^"']*)["']/g;
  const jsxTextRe = />([^<>{}\n]*[A-Za-z]{3,}[^<>{}\n]*)</g;

  for (const filePath of files) {
    if (!filePath.endsWith('.tsx')) continue;
    const rel = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      let m;
      attrRe.lastIndex = 0;
      while ((m = attrRe.exec(line)) !== null) {
        const val = m[2].trim();
        if (/[A-Za-z]{2,}/.test(val)) {
          findings.push({ file: rel, line: idx + 1, kind: m[1], text: val });
        }
      }
      jsxTextRe.lastIndex = 0;
      while ((m = jsxTextRe.exec(line)) !== null) {
        const val = m[1].trim();
        if (/[A-Za-z]{3,}/.test(val) && !/^https?:\/\//.test(val)) {
          findings.push({ file: rel, line: idx + 1, kind: 'jsx-text', text: val });
        }
      }
    });
  }

  return findings;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await loadAllExtraTranslations();
  const { totalKeys, perLang } = auditUiStrings();
  console.log(`=== i18n Key Audit (total keys: ${totalKeys}) ===`);
  for (const [code, stats] of Object.entries(perLang)) {
    const untranslated = stats.missing.length + stats.empty.length + stats.identicalToEnglish.length;
    console.log(
      `${code.padEnd(4)} | missing: ${String(stats.missing.length).padStart(3)} | empty: ${String(stats.empty.length).padStart(2)} | identical: ${String(stats.identicalToEnglish.length).padStart(3)} | untranslated: ${String(untranslated).padStart(3)} | placeholderMismatch: ${stats.placeholderMismatch.length}`
    );
  }

  const hardcoded = scanHardcodedEnglish();
  console.log(`\n=== Hardcoded English JSX/Attribute Scan ===`);
  console.log(`Total potential hardcoded strings in src/**/*.tsx: ${hardcoded.length}`);
  for (const item of hardcoded.slice(0, 40)) {
    console.log(`  ${item.file}:${item.line} [${item.kind}] ${item.text}`);
  }
  if (hardcoded.length > 40) {
    console.log(`  ... and ${hardcoded.length - 40} more`);
  }
}
