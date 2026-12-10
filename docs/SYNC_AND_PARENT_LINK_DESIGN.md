# Architecture & Design Note: Cross-Device Sync & Parent/Teacher Links

**Status:** Optional Supabase accounts & validated key-versioned sync **implemented behind feature flags (`VITE_ACCOUNTS_ENABLED=false`, `VITE_MINOR_SIGNUP_ENABLED=false`)**.  
**Guest / Offline Baseline:** Local-first JSON Export/Import on `/settings` (`exportLearnerBackup()` / `parseLearnerBackup()` / `applyLearnerBackup()` in `src/lib/storage.ts`) continues to work unchanged without accounts.  
**Still Not Implemented (Intentional):** Public profiles, leaderboards, social features, and parent/teacher analytics dashboards remain excluded.

---

## 1. Current Architecture (Optional Accounts + Offline-First Sync)

स्वYAM remains **offline-first with full guest mode**:

- When `VITE_ACCOUNTS_ENABLED` is `false` (default), `@supabase/supabase-js` is never loaded or called, no account UI renders, and all data lives solely in the student's browser.
- When `VITE_ACCOUNTS_ENABLED=true`, students aged 13+ can create an optional email/password account (`supabase/migrations/202612100001_accounts_rls.sql`) storing only:
  - Age band (`13-15`, `16-17`, or `18+` — never date of birth), optional 30-char nickname, language, and account status (`pending_guardian`, `active`, `suspended`).
  - Optimistically versioned `learner_state` JSONB (`<= 512 KB`), strictly allowlisted to `SYNC_KEYS` (`PREFERENCES`, `PROGRESS`, `MY_CLASS_LEVEL`, `MY_CLASS_LAST`, `PLANNER_TASKS`, `EXAM_TARGET`, `COACH_PROFILE` with `marks` stripped unless `marks_sync` is explicitly turned on, `MENTOR_PLANS`, `MENTOR_PROGRESS`).
  - Explicit versioned consent records (`consents` table: `terms`, `privacy`, `ai_features`, `data_sync`, `marks_sync`) and hashed guardian consent requests (`guardian_consents`, service-role only).
- **Never synced or stored on server:** AI chat history (`SARTHI_CHAT`), AI-generated chapter packs (`CLASS_PACK_PREFIX`), AI coach plans (`COACH_PLAN`), uploaded marksheet/doubt photos, or AI questions.
- **Shared-device safety:** Choosing "Are you on a shared computer?" at login keeps Supabase Auth tokens in `sessionStorage` via a custom storage adapter, and signing out wipes local study keys automatically in shared mode (or by default prompt).
- **Under-18 protection:** Under-13 signup is refused cleanly. For ages 13–17 (`VITE_MINOR_SIGNUP_ENABLED`), `email_link_dev` works only outside production and `digilocker_stub` / production deployments refuse to activate minor accounts until a real DPDP Rule 10 guardian verifier is integrated.

---

## 2. Why Parent/Teacher Analytics Dashboards Remain Excluded

Exposing student chat histories, wrong answers, marksheets, or behavioural timelines to external dashboards introduces disproportionate surveillance, trust, and child-privacy risks. If read-only progress summaries for families are reconsidered in the future, prefer client-side printable digests (`window.print()` / local JSON export) rather than building teacher/parent tracking portals.
