# Owner Pre-Launch Action Checklist

This document tracks every business, legal, operational, and third-party decision that cannot be automated in code and must be completed by the repository owner before a public release to Indian school students (ages 13–18).

Related code placeholders can be listed anytime via:

```bash
npm run legal:check
```

Run `npm run legal:check -- --strict` once every item below is filled in.

---

## Required Actions

- **AI stays off in production until the owner has resolved the provider's age terms and set `AI_ENABLED=true` deliberately.**
  - *Why:* `isAiEnabled()` defaults to `false` when `AI_ENABLED` is unset, `false`, or invalid, and `.env.example` ships `AI_ENABLED=false` so offline templates and notes run safely until item (a) below is resolved.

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

- **(f) Engage an Indian lawyer to review `/privacy`, `/terms`, and the parental-consent approach before 13 May 2027**
  - *Why:* Digital Personal Data Protection Act (DPDPA) obligations around verifiable parental consent and minor data practices are time-sensitive ahead of May 2027. Have qualified Indian counsel review `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`, and the `ConsentVerificationProvider` design in `src/lib/consent.ts`. (`{{OWNER: parental consent approach, lawyer to advise before 13 May 2027}}`, `{{OWNER: governing law and liability wording, lawyer to draft}}`)

- **(g) Verify helpline numbers and availability before every release**
  - *Why:* Student distress routing in `shared/safety.ts`, `src/components/SupportCard.tsx`, and `src/pages/HelpPage.tsx` displays `14416`, `1800-891-4416`, `1098`, and `112`. Helpline numbers and hours must be verified directly before every release so minors never get disconnected numbers.

- **(h) Fill in grievance, owner, and security contact placeholders**
  - *Why:* `{{OWNER: grievance officer name, email, response time}}` (`src/pages/PrivacyPage.tsx`), `{{OWNER: name}}` (`README.md`), and `{{OWNER: security contact email}}` / `{{OWNER: production domain}}` (`SECURITY.md`, `public/.well-known/security.txt`) must hold working owner contacts before public use.

- **(i) Provision the Upstash Redis database and configure production environment variables**
  - *Why:* In `VERCEL_ENV=production`, `/api/gemini` refuses requests with `503 SERVICE_MISCONFIGURED` unless `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured (or `ALLOW_IN_MEMORY_RATE_LIMIT=true` is intentionally opted in). Configure `RATE_LIMIT_SALT` (strong random 32+ byte secret), `GEMINI_API_KEY`, `AI_ENABLED`, `AI_DAILY_REQUEST_CAP`, `AI_DAILY_PER_IP_CAP` (raise if schools/cyber cafés share IPs), and `AI_RATE_LIMIT_PER_MIN` in Vercel Project Settings.

- **(j) Re-run a full security, accessibility, and legal review after completing (a)–(i)**
  - *Why:* Re-verify `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run legal:check -- --strict`, and `npm audit` on the final deployment configuration.
