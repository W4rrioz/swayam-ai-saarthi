#!/usr/bin/env node
/**
 * Generates public/.well-known/security.txt (and updates SECURITY.md contact details when set)
 * from OWNER_CONFIG in src/config/owner.ts at build time. Skips writing and warns when empty.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT_DIR, loadOwnerConfig } from './check-placeholders.mjs';

export function buildSecurityTxtContent(ownerConfig) {
  const securityEmail = (ownerConfig?.securityEmail ?? '').trim();
  const rawDomain = (ownerConfig?.productionDomain ?? '').trim();
  if (!securityEmail || !rawDomain) {
    return null;
  }

  const domain = rawDomain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (!domain) {
    return null;
  }

  return [
    `Contact: mailto:${securityEmail}`,
    'Expires: 2027-06-30T23:59:59Z',
    'Preferred-Languages: en, hi',
    `Canonical: https://${domain}/.well-known/security.txt`,
    '',
  ].join('\n');
}

export function buildSecurityMarkdown(ownerConfig) {
  const securityEmail = (ownerConfig?.securityEmail ?? '').trim();
  const domain = (ownerConfig?.productionDomain ?? '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

  const contactLine = securityEmail
    ? `- **Contact:** [mailto:${securityEmail}](mailto:${securityEmail})${domain ? ` (Canonical: https://${domain}/.well-known/security.txt)` : ''}`
    : '- **Contact:** Security contact details are configured in `src/config/owner.ts` and will be added here and at `/.well-known/security.txt` before public launch.';

  return [
    '# Security Policy',
    '',
    'Thank you for helping keep **स्वYAM** and its student learners safe.',
    '',
    '## Reporting a Vulnerability',
    '',
    contactLine,
    '- Look also at `/.well-known/security.txt` once generated for a configured deployment.',
    '- Please do **not** open public GitHub issues for suspected security vulnerabilities before giving maintainers time to investigate.',
    '',
    '## Guidelines for Reporters',
    '',
    '- Test against a local development checkout whenever possible (`npm run dev`).',
    '- Do **not** run automated denial-of-service / load floods against hosted endpoints (`/api/gemini`, `/api/feedback`) or trigger excessive Gemini API spend.',
    '- Do **not** submit real student personal information, marksheets, or minor data when reproducing an issue.',
    '',
    '## Security Architecture Notes',
    '',
    '- Server-owned prompts and static system templates live in `shared/prompts.ts`.',
    '- Client IP addresses are HMAC-hashed via `RATE_LIMIT_SALT` before hitting Upstash Redis rate limiting (`shared/serverHttp.ts`).',
    '- Production CSP and security headers are configured in `vercel.json`.',
    '',
  ].join('\n');
}

export function runGenerateSecurityFiles(rootDir = REPO_ROOT_DIR) {
  const ownerConfig = loadOwnerConfig(rootDir);
  const securityTxtContent = buildSecurityTxtContent(ownerConfig);
  const targetPath = path.join(rootDir, 'public', '.well-known', 'security.txt');

  if (!securityTxtContent) {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    return {
      written: false,
      targetPath,
      warning:
        'OWNER_CONFIG.securityEmail or OWNER_CONFIG.productionDomain is empty in src/config/owner.ts; skipping public/.well-known/security.txt generation.',
    };
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, securityTxtContent, 'utf8');

  const securityMdPath = path.join(rootDir, 'SECURITY.md');
  fs.writeFileSync(securityMdPath, buildSecurityMarkdown(ownerConfig), 'utf8');

  return {
    written: true,
    targetPath,
    warning: null,
  };
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliMain) {
  const result = runGenerateSecurityFiles();
  if (!result.written && result.warning) {
    console.warn(`[security.txt] ${result.warning}`);
  } else if (result.written) {
    console.log(`Generated ${path.relative(REPO_ROOT_DIR, result.targetPath).replace(/\\/g, '/')}`);
  }
}
