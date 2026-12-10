#!/usr/bin/env node
/**
 * Lists every remaining `{{OWNER: ...}}` placeholder in src/, docs/, public/, README.md, and SECURITY.md.
 * Exits 0 by default so local checks remain informational; exits 1 with `--strict`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');
const PLACEHOLDER_RE = /\{\{OWNER:[^}]*\}\}/g;

const TARGET_DIRS = ['src', 'docs', 'public'];
const TARGET_FILES = ['README.md', 'SECURITY.md'];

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

const strict = process.argv.includes('--strict');
const filesToScan = [
  ...TARGET_DIRS.flatMap((dir) => collectFiles(path.join(ROOT_DIR, dir))),
  ...TARGET_FILES.map((file) => path.join(ROOT_DIR, file)).filter((p) => fs.existsSync(p)),
];

const findings = [];

for (const filePath of filesToScan) {
  const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((lineText, idx) => {
    const matches = lineText.match(PLACEHOLDER_RE);
    if (matches) {
      for (const m of matches) {
        findings.push({ file: relPath, line: idx + 1, match: m });
      }
    }
  });
}

if (findings.length === 0) {
  console.log('No {{OWNER: ...}} placeholders remaining.');
  process.exit(0);
}

console.log(`Found ${findings.length} {{OWNER: ...}} placeholder(s):`);
for (const item of findings) {
  console.log(`- ${item.file}:${item.line} -> ${item.match}`);
}

process.exit(strict ? 1 : 0);
