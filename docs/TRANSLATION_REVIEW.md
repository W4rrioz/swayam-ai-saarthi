# Translation Review Guide

All non-English translations in `src/lib/i18n.ts`, `src/lib/i18n/*.ts` (`src/lib/i18nTranslations.ts`), and `shared/safety.ts` were machine-generated to ensure every supported Indian language (`hi`, `bn`, `mr`, `te`, `ta`, `gu`, `kn`, `ml`, `pa`, `or`, `as`, `ur`) has complete coverage without falling back to English.

Native speakers should review and refine these translations before public launch, in the following priority order:

1. **Safety & Crisis Support (Highest Priority)**
   - `shared/safety.ts`: `CRISIS_SUPPORT_MESSAGES` (`buildSupportMessage`, shared by server and client when distress is detected)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `help.*`, `helpline.*`, `support.*` (helpline names, descriptions, and trusted-adult advice on `/help` and `SupportCard`)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `ai.disclaimer*`, `ai.error.blocked*`, `ai.error.rateLimited*`, `ai.error.disabled`

2. **Consent & Minor Privacy**
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `aiConsent.*` (first-use Live AI consent gate, shared-computer prompt, data-sharing notice)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `coach.ocrConsent*`, `coach.ocrRedactTip`, `tutor.photoConsent*` (photo upload consent & privacy tips)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `guardian.*` (parent/guardian verification notice & revoke flow)

3. **Legal & Policy Pages**
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `privacy.*`, `legal.*` (`/privacy`)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `terms.*` (`/terms`)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `about.*` (`/about`)
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `footer.affiliationNotice`, `courses.sampleNotice`, `courses.illustrativeFigures`

4. **Navigation, Settings & Core Study UI**
   - `src/lib/i18n.ts` & `src/lib/i18n/*.ts`: `nav.*`, `settings.*`, `settingsMenu.*`, `voice.*`, `auth.*`, `account.*`, `sync.*`, and page keys (`home.*`, `myClass.*`, `tutor.*`, `coach.*`, `mentor.*`, `myLearning.*`, `planner.*`, `courses.*`, `search.*`, `helper.*`)

## Scope Note
Large curriculum and catalog datasets (`src/data/courses.ts`, `src/data/skills.ts`, `src/data/classData.ts`, `src/data/assessments.ts`) are intentionally kept in English.
