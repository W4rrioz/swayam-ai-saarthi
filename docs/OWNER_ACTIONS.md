# Owner Pre-Launch Action Checklist

This document tracks every business, legal, operational, and third-party decision that cannot be automated in code and must be completed by the repository owner before a public release to Indian school students (ages 13–18).

Related code placeholders and empty `OWNER_CONFIG` fields can be checked anytime via:

```bash
npm run legal:check
```

To launch into production: fill all fields in `src/config/owner.ts` (`OWNER_CONFIG`) and resolve any remaining placeholders, then `prebuild` (`npm run build`) and `npm run legal:check -- --if-production` / `--strict` will pass and generate `public/.well-known/security.txt`.

---

## Required Actions

- **AI stays off in production until the owner has resolved the provider's age terms and set `AI_ENABLED=true` deliberately.**
  - *Why:* `isAiEnabled()` defaults to `false` when `AI_ENABLED` is unset, `false`, or invalid, and `.env.example` ships `AI_ENABLED=false` so offline templates and notes run safely until item (a) below is resolved.

- **Keep `VITE_ACCOUNTS_ENABLED` and `VITE_MINOR_SIGNUP_ENABLED` off (`false`) until every account, Supabase, guardian verification, and legal item below is complete.**
  - *Why:* Storing account credentials or synced records for minors (ages 13–17) carries statutory obligations under India's DPDP Act and Rules; guest mode must remain the sole enabled mode until setup and review are finished.

- **(a) Resolve Google’s under-18 clause for the Gemini API**
  - *Why:* The Google Gemini API terms include age/audience restrictions around services directed at or likely to be accessed by people under 18. Obtain written clarification/permission from Google, switch to another provider via `shared/provider.ts`, or narrow the audience—and consider setting `AI_ENABLED=false` in production until resolved.

- **(b) Use a billing-enabled Gemini API key with a hard spending cap**
  - *Why:* Standard free-tier Gemini API keys may allow submitted prompts and images to be logged by Google for product improvement, which is inappropriate for minor student data. Enable paid billing, set a strict monthly budget cap + API restrictions in Google Cloud, and monitor usage.

- **(c) Conduct trademark searches for `स्वYAM` / `SWAYAM` and `Sarthi` / `Saarthi` and decide whether to rename**
  - *Why:* Government of India operates the SWAYAM MOOC platform (`swayam.gov.in`), and educational/AI services use similar names (`SWAYAM`, `Sarthi`/`Saarthi`). Confirm trademark availability in India before public release to avoid confusion or trademark disputes.

- **(d) Obtain written permission before ever naming real organisations in listings**
  - *Why:* Naming real training institutes, companies, employers, or certification bodies without permission risks trademark or misrepresentation claims. Current listings use clearly fictional `Demo ...` placeholders only (`tests/unit/coursesData.test.ts`).

- **(e) Choose an explicit licence and consider operating through a registered entity**
  - *Why:* Currently `README.md` states all rights reserved with no `LICENSE` file; open-source or public deployment needs a clear `LICENSE`, and operating a minor-facing service through a registered organisation limits personal liability and simplifies statutory registrations.

- **(f) Engage an Indian lawyer to review every page (`/privacy`, `/terms`, `/about`, `/help`, account/signup notices), DPDP breach-notification duties, and the parental-consent plan before 13 May 2027**
  - *Why:* Digital Personal Data Protection Act (DPDPA) obligations around verifiable parental consent, minor data practices, and security incident reporting are time-sensitive ahead of May 2027. Have qualified Indian counsel review `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`, `src/pages/AboutPage.tsx`, `src/pages/GuardianConfirmPage.tsx`, and `src/lib/consent.ts` (`// OWNER: verifiable parental consent approach, lawyer to advise before 13 May 2027`), draft `OWNER_CONFIG.governingLaw` in `src/config/owner.ts`, and advise on breach response duties.

- **(g) Verify helpline numbers and availability before every release**
  - *Why:* Student distress routing in `shared/safety.ts`, `src/components/SupportCard.tsx`, and `src/pages/HelpPage.tsx` displays `14416`, `1800-891-4416`, `1098`, and `112`. Helpline numbers and hours must be verified directly before every release so minors never get disconnected numbers.

- **(h) Fill `src/config/owner.ts` (`OWNER_CONFIG`) with owner, grievance, domain, and security contacts**
  - *Why:* Leave `src/config/owner.ts` empty during development (the UI shows neutral pre-launch fallbacks and skips `security.txt`), and fill `ownerName`, `grievanceName`, `grievanceEmail`, `grievanceResponseTime`, `securityEmail`, `productionDomain`, and `governingLaw` before launch. Production builds (`VERCEL_ENV=production` or `CI_STRICT_LEGAL=true`) fail until all `OWNER_CONFIG` fields are filled and `public/.well-known/security.txt` can be generated at build time.

- **(i) Provision the Upstash Redis database and configure production environment variables**
  - *Why:* In `VERCEL_ENV=production`, `/api/gemini` refuses requests with `503 SERVICE_MISCONFIGURED` unless `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured (or `ALLOW_IN_MEMORY_RATE_LIMIT=true` is intentionally opted in). Configure `RATE_LIMIT_SALT` (strong random 32+ byte secret), `GEMINI_API_KEY`, `AI_ENABLED`, `AI_DAILY_REQUEST_CAP`, `AI_DAILY_PER_IP_CAP` (raise if schools/cyber cafés share IPs), `AI_DAILY_PER_USER_CAP`, `AI_RATE_LIMIT_PER_MIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `CRON_SECRET` in Vercel Project Settings. Never put `SUPABASE_SERVICE_ROLE_KEY` in any `VITE_` variable.

- **(j) Complete setup for the production Supabase project (`eybiohevdbseqodhgkez`) and any separate preview project (Mumbai / `ap-south-1`), accept Supabase Terms & Data Processing Terms, and configure Auth protections**
  - *Why:* Student account data requires clear processor agreements (DPA) and Indian regional proximity where available. `vercel.json` CSP `connect-src` is now narrowed to `https://eybiohevdbseqodhgkez.supabase.co` for production (remember to allow your separate preview project origin during Vercel preview testing if needed, or verify locally via `vite preview` + `VITE_SUPABASE_URL`). In Supabase Auth settings: configure custom SMTP so verification/reset emails come from your domain, require email confirmations, and enable leaked-password protection if your Supabase plan supports it.

- **(k) Choose and integrate a DPDP Rule 10 guardian verification method (plus transactional email & bot-check providers)**
  - *Why:* Under `shared/guardianVerification.ts`, `digilocker_stub` throws and `email_link_dev` refuses in `VERCEL_ENV=production` (`{{OWNER: choose and integrate a verification method that meets DPDP Rule 10 before enabling under-18 sign-up in production}}`). Also create/configure the transactional email account (`EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`) and Cloudflare Turnstile bot-check site key (`VITE_CAPTCHA_SITE_KEY`, adding `https://challenges.cloudflare.com` to `vercel.json` CSP).

- **(l) Write a Data Breach Response Plan, finalize account retention/inactivity warning policy, and enable `ACCOUNT_PURGE_ENABLED`**
  - *Why:* Define roles, containment, forensics, and DPDP Board / affected-user notification timelines before launch (with Indian counsel). Decide `ACCOUNT_RETENTION_DAYS` (default `365`), whether to send advance inactivity warning emails before deletion, and whether/when to set `ACCOUNT_PURGE_ENABLED=true` with a strong `CRON_SECRET`.

- **(m) Re-run a full security, accessibility, database RLS, and legal review after completing (a)–(l)**
  - *Why:* Re-verify `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `supabase test db` (pgTAP), `npm run test:e2e`, `npm run legal:check -- --strict`, and `npm audit` on the final deployment configuration before flipping feature flags on.
