# स्वYAM — AI Study Companion & Skill Learning

No-login PWA study companion for Indian learners (Classes 8–12 NCERT subjects and practical vocational/tech skills), powered by Google Gemini (`gemini-3.5-flash-lite`) with offline-first local persistence.

## Screenshots

- TODO: Add Home & Ask Sarthi chatbot screenshot
- TODO: Add Class 8–12 Study Hub & Sarthi Chalkboard screenshot
- TODO: Add AI Study & Career Coach (6-tab roadmap + marksheet upload) screenshot
- TODO: Add Mobile & GenZ dark theme screenshots

## Features

- **Ask Sarthi & Home Study Chatbot:** Conversational Q&A with automatic step-by-step animated **Sarthi Chalkboard** (`SarthiChalkboard`) for numericals, cancellation support, honest offline fallback linking to `/my-class` notes, and visible AI mistake disclaimer.
- **Class 8–12 Study Hub (`/my-class` & `/sarthi`):** Subject/chapter browser across Classes 8–12, curated YouTube chapter videos (with direct **Open on YouTube** fallback links), revision notes, chapter quizzes, daily practice streak, printable practice tests, and Mistakes Notebook logging.
- **AI Study & Career Coach (`/coach`):** Optional marksheet photo extraction (client-side image downscaling, MIME/size checks, per-session consent before upload, no image persistence) and a 6-tab study/career roadmap, clearly badged when falling back to an offline template.
- **Self-Paced Skill Mentor (`/mentor`):** 22 vocational & tech skill pathways with checklists, Socratic mentor hints, and customizable plans.
- **Free Skill Courses (`/courses`, `/learn/:slug`):** 40 curated courses with search, multi-filter comparison, lesson notes, bookmarks, and timed assessments.
- **Exam Study Planner (`/planner`):** Exam target countdown and automated study tasks from weak/unattempted chapters.
- **Cyber-Café Helper Mode (`/helper`):** Shared-computer learner counter and one-click session reset (preserves accessibility, language, and theme preferences).
- **Accessibility & Multilingual UI (`/settings`):** Millennial Paper and GenZ Dark Poster themes, voice guidance (Web Speech TTS/STT), high-contrast mode, dyslexia-friendly font, reduced motion, text scaling, `ur` RTL support, full English + Hindi UI (`hi`) with automatic English fallback for unreviewed strings in other supported Indian languages, plus JSON backup export/import. See [docs/SYNC_AND_PARENT_LINK_DESIGN.md](docs/SYNC_AND_PARENT_LINK_DESIGN.md) for cross-device sync and parent/teacher link architecture & privacy trade-offs.
- **Resilient Offline PWA:** App-shell precaching, offline fallback page (`/offline.html`), root + route `ErrorBoundary` (never auto-deletes user data), and non-destructive `localStorage` schema migrations.

## Architecture

- **Frontend:** React 19, Vite 6, TypeScript (`strict: true`), Tailwind CSS 4, React Router 7, Lucide icons, `vite-plugin-pwa` (Workbox).
- **Shared AI Contracts (`shared/`):**
  - `shared/config.ts` — single source of truth for `DEFAULT_GEMINI_MODEL` (`gemini-3.5-flash-lite`), `GEMINI_MODEL` server override resolution, per-action `thinkingLevel`, and `maxOutputTokens`.
  - `shared/prompts.ts` — server-owned prompt builder (`buildPrompt(action, payload)`), strict input/length/MIME/base64 validators, shared minor-safety `SAFETY_PREAMBLE`, and `GEMINI_SAFETY_SETTINGS`.
- **Server Proxy & Local Middleware:**
  - `api/gemini.ts` — Vercel serverless handler (`GET` status check, `POST` validated AI action proxy, `x-goog-api-key` header auth, optional Upstash Redis sliding-window rate limiting with in-memory dev fallback, redacted upstream error codes).
  - `api/feedback.ts` — rate-limited thumbs up/down feedback endpoint accepting allowlisted metadata only (`action`, `rating`, `language`, optional `classLevel`, `timestamp`), rejecting unexpected fields such as question text.
  - `vite.config.ts` — local dev `/api/gemini` and `/api/feedback` middleware, plus PWA manifest/service worker config and `ANALYZE=true` bundle visualizer.
- **Client Persistence (`src/lib/storage.ts`):** `localStorage`-based persistence with `runMigrations()` executed before render (`CURRENT_STORAGE_SCHEMA_VERSION = 3`), safe corrupt-JSON fallback defaults, and whitelisted backup export/import.

## Environment Variables

| Variable                   | Required    | Side        | Default / Behavior                                                      | Purpose                                                                         |
| -------------------------- | ----------- | ----------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `AI_ENABLED`               | Required to enable | Server only | `false` (off unless set to `true`, `1`, `on`, or `yes`)                 | Master switch for live `/api/gemini` calls; keep `false` until terms resolved. |
| `AI_PROVIDER`              | Optional    | Server only | `gemini`                                                                | Selects the active AI provider implementation in `shared/provider.ts`.          |
| `GEMINI_API_KEY`           | When AI on  | Server only | Empty (`503 NO_KEY` on `/api/gemini`)                                   | Authenticates `/api/gemini` requests to Google Gemini via `x-goog-api-key`.     |
| `GEMINI_MODEL`             | Optional    | Server only | `gemini-3.5-flash-lite`                                                 | Overrides the Gemini model ID in `shared/config.ts`.                            |
| `AI_DAILY_REQUEST_CAP`     | Optional    | Server only | `3000`                                                                  | Global UTC-day ceiling across all requests before returning `429 RATE_LIMITED`. |
| `AI_DAILY_PER_IP_CAP`      | Optional    | Server only | `400`                                                                   | Per-IP UTC-day request ceiling for guests; raise for schools/cyber cafés.       |
| `AI_DAILY_PER_USER_CAP`    | Optional    | Server only | `100`                                                                   | Per-signed-in active user UTC-day AI request ceiling.                           |
| `AI_RATE_LIMIT_PER_MIN`    | Optional    | Server only | `20`                                                                    | Per-IP requests per minute ceiling; raise when schools or shared networks need. |
| `RATE_LIMIT_SALT`          | Recommended | Server only | Ephemeral per-instance fallback if unset (set 32+ bytes in production)  | Secret salt for HMAC-SHA-256 hashing of client IPs, user IDs & guardian emails. |
| `ALLOW_IN_MEMORY_RATE_LIMIT` | Optional  | Server only | `false`                                                                 | Opt-in override if running Vercel production without Upstash Redis.             |
| `TRUST_PROXY_XFF`          | Optional    | Server only | `false`                                                                 | Set `true` only behind a trusted reverse proxy using `x-forwarded-for`.         |
| `UPSTASH_REDIS_REST_URL`   | Recommended | Server only | Unset (`503 SERVICE_MISCONFIGURED` in Vercel prod unless opted out)     | Upstash Redis REST endpoint for distributed rate limits & daily caps.           |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Server only | Unset                                                                   | Upstash Redis REST token paired with `UPSTASH_REDIS_REST_URL`.                  |
| `VITE_ACCOUNTS_ENABLED`    | Optional    | Client safe | `false`                                                                 | Feature flag enabling optional Supabase accounts & cloud sync UI/client.        |
| `VITE_MINOR_SIGNUP_ENABLED`| Optional    | Client safe | `false`                                                                 | Feature flag enabling under-18 guardian verification signup flow (keep `false` until Rule 10 verifier exists). |
| `VITE_SUPABASE_URL`        | When accounts on | Client safe | Unset                                                              | Supabase project URL (`https://<project>.supabase.co`).                         |
| `VITE_SUPABASE_ANON_KEY`   | When accounts on | Client safe | Unset                                                              | Public Supabase `anon` key (protected by strict RLS on all tables).             |
| `VITE_CAPTCHA_SITE_KEY`    | Optional    | Client safe | Unset                                                                   | Cloudflare Turnstile site key for signup bot-check when configured.             |
| `SUPABASE_URL`             | When accounts on | Server only | Unset                                                              | Supabase project URL used by serverless endpoints.                              |
| `SUPABASE_SERVICE_ROLE_KEY`| When accounts on | Server only | Unset (**NEVER put in client code or `VITE_` variables**)          | Server-only Supabase service-role key for guardian verification, deletion & purge. |
| `EMAIL_PROVIDER`           | Optional    | Server only | Unset (e.g. `resend`)                                                   | Transactional email provider for guardian verification/revoke emails.           |
| `RESEND_API_KEY`           | When email on | Server only | Unset                                                                 | Resend API key for `EMAIL_PROVIDER=resend`.                                     |
| `EMAIL_FROM`               | When email on | Server only | Unset                                                                 | Verified sender address for guardian emails.                                    |
| `GUARDIAN_VERIFIER`        | Optional    | Server only | `digilocker_stub` (`email_link_dev` non-prod only)                      | Rule 10 guardian verifier; refuses non-real implementations in production.      |
| `ACCOUNT_RETENTION_DAYS`   | Optional    | Server only | `365`                                                                   | Days of inactivity before scheduled cron purge removes an account.              |
| `ACCOUNT_PURGE_ENABLED`    | Optional    | Server only | `false`                                                                 | Master switch allowing `api/cron/purge-inactive` to delete inactive accounts.   |
| `CRON_SECRET`              | When cron on | Server only | Unset                                                                  | Bearer secret authenticating scheduled cron requests to `/api/cron/purge-inactive`. |
| `VITE_PLAUSIBLE_DOMAIN`    | Optional    | Client safe | Unset (analytics disabled)                                              | Enables Plausible script when set, honoring browser Do Not Track / GPC signals. Enabling this also requires adding your Plausible domain (e.g. `https://plausible.io`) to `script-src` and `connect-src` in `vercel.json`'s `Content-Security-Policy`. |
| `ANALYZE`                  | Optional    | Build tool  | Unset (`'true'` enables `dist/stats.html`)                              | Generates interactive `rollup-plugin-visualizer` bundle report on build.        |

**CSP note for production (`vercel.json`):** `vercel.json` locks `connect-src` to the production Supabase origin `https://eybiohevdbseqodhgkez.supabase.co` (no wildcard `*.supabase.co`). If you test accounts against a separate preview Supabase project on a Vercel preview deployment, temporarily allow that preview origin (or test locally with `vite preview`, which derives CSP from `VITE_SUPABASE_URL`), and add `https://challenges.cloudflare.com` to `script-src`, `frame-src`, and `connect-src` only if enabling `VITE_CAPTCHA_SITE_KEY`.

Never expose Gemini secrets or `SUPABASE_SERVICE_ROLE_KEY` via `VITE_*` variables. Client builds do not read `VITE_GEMINI_API_KEY`.

## Local Development

```bash
cp .env.example .env
# By default AI_ENABLED=false so offline fallbacks run safely without sending requests upstream.
# To test live Gemini locally, set AI_ENABLED=true and add GEMINI_API_KEY=... in .env (never commit .env).

npm ci
npm run dev
```

Available scripts:

- `npm run dev` — start Vite dev server with `/api/gemini` middleware at `http://localhost:5173`.
- `npm run typecheck` — run strict TypeScript checking (`tsc --noEmit`).
- `npm run lint` — run ESLint 9 flat config checks across the workspace.
- `npm run format:check` — verify Prettier formatting (ignores `src/data/**`).
- `npm test` — run Vitest unit & API handler tests (`jsdom`).
- `npm run test:e2e` — run Playwright smoke test (`tests/e2e/smoke.spec.ts`).
- `npm run build` — typecheck and build production assets + service worker into `dist/`.
- `npm run preview` — preview production build locally.
- `node scripts/check-youtube.mjs` — check unique YouTube IDs in `src/data/**` via oEmbed and write `reports/youtube-check.json` without editing data.
- `npm run legal:check` — scan `src/`, `public/`, `scripts/`, and `src/config/owner.ts` for owner placeholders or empty `OWNER_CONFIG` fields (also runs via `prebuild` with `--if-production`, failing builds only when `VERCEL_ENV=production` or `CI_STRICT_LEGAL=true`).

## Legal, Safety & Transparency Pages

- `/privacy` — plain-language Privacy Policy template (all `STORAGE_KEYS`, server/AI data flow, IP hashing, parent/guardian notes, reading grievance/operator contacts from `src/config/owner.ts`).
- `/terms` — Terms of Use template (AI limits, non-professional advice disclaimer, sample data notice, and optional governing-law wording from `src/config/owner.ts`).
- `/about` — independent-project statement, operator contact section (`src/config/owner.ts`), and transparency links.
- `/help` — student support and confidential India distress helpline directory (`Tele-MANAS 14416`, `Childline 1098`, `112`).
- See [docs/OWNER_ACTIONS.md](docs/OWNER_ACTIONS.md) for required pre-launch legal, operational, and environment setup actions. To launch into production, fill every field in `src/config/owner.ts` so `prebuild` generates `public/.well-known/security.txt` and `--if-production` checks pass.

## Vercel Deployment

1. Import the repository into Vercel as a Vite project (Node.js 22 runtime recommended).
2. Configure environment variables in Vercel Project Settings:
   - `GEMINI_API_KEY` (required for shared `/api/gemini` AI features).
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (recommended for distributed per-IP rate limiting across serverless instances).
   - `GEMINI_MODEL` (optional).
3. Ensure a spending cap and API key restrictions are set in Google Cloud / Google AI Studio before publishing.
4. Ensure all fields in `src/config/owner.ts` (`OWNER_CONFIG`) are filled before setting `VERCEL_ENV=production` (`prebuild` enforces `check-placeholders.mjs --if-production` and generates `public/.well-known/security.txt`).
5. Deploy (`vercel.json` handles `/api/*` routing alongside SPA rewrites and excludes `/sw.js`, `/registerSW.js`, `/workbox-*.js`, `/manifest.webmanifest`, `/offline.html`, `/theme-init.js`, `/.well-known/*`, and `/favicon.svg`).

## Security & Trust Notes

- Prompts are constructed server-side from typed actions (`chat`, `chat-board`, `class-tutor-board`, `class-tutor-text`, `chapter-pack`, `marksheet`, `photo-doubt`, `coach-plan`, `mentor-plan`, `mentor-guide`); arbitrary system/user prompts are rejected (`400 INVALID_INPUT`).
- All payloads are bounds-checked (`question <= 2000`, `history <= 10`, request body `< 4.5 MB` Vercel limit), and images are restricted to JPEG/PNG/WebP with client-side downscaling before upload.
- Upstream Gemini errors are mapped to safe typed codes (`NO_KEY`, `RATE_LIMITED`, `NETWORK`, `TIMEOUT`, `UPSTREAM`, `BLOCKED`, `BAD_RESPONSE`) without leaking raw upstream errors or secrets.
- Every system prompt includes minor-appropriate guidance and prompt-injection resilience rules, paired with Gemini `safetySettings` and a visible in-UI disclaimer reminding students to verify answers with textbooks or teachers.
- Settings progress export/import strictly excludes `swayam-preferences`, caps import file size (`2 MB`), validates schema version & entry types, and requires confirmation before overwriting.

## Known Issues

- **`npm audit` 4 moderate findings (`glob` / `minimatch` in dev build dependencies):** `npm audit` reports 4 moderate severity advisories in `glob` (`<=14.0.5`) and `minimatch` (`7.0.0 - 11.0.7`), pulled in exclusively by build-time PWA tooling (`workbox-build >=7.4.0` <- `vite-plugin-pwa ^2.0.0`). Running `npm audit fix` without `--force` leaves them unchanged because resolving them currently proposes a breaking downgrade to `vite-plugin-pwa@1.1.0`; CI gates on `npm audit --audit-level=high` and these packages do not run in browser or serverless production bundles.

## License & Ownership

- **License:** No license has been chosen yet. All rights are reserved by the repository owner until an explicit `LICENSE` file is added.
- **Owner:** Fill `ownerName` in `src/config/owner.ts` before launch (`{{OWNER: name}}`).
