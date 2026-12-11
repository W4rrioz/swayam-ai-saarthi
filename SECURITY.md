# Security Policy

Thank you for helping keep **स्वYAM** and its student learners safe.

## Reporting a Vulnerability

- **Contact:** {{OWNER: security contact email and response window}}
- Look also at `/.well-known/security.txt`.
- Please do **not** open public GitHub issues for suspected security vulnerabilities before giving maintainers time to investigate.

## Guidelines for Reporters

- Test against a local development checkout whenever possible (`npm run dev`).
- Do **not** run automated denial-of-service / load floods against hosted endpoints (`/api/gemini`, `/api/feedback`) or trigger excessive Gemini API spend.
- Do **not** submit real student personal information, marksheets, or minor data when reproducing an issue.

## Security Architecture Notes

- Server-owned prompts and static system templates live in `shared/prompts.ts`.
- Client IP addresses are HMAC-hashed via `RATE_LIMIT_SALT` before hitting Upstash Redis rate limiting (`shared/serverHttp.ts`).
- Production CSP and security headers are configured in `vercel.json`.
