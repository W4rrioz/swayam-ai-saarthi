# Student Distress Backstop Notes (`shared/safety.ts`)

## Important Limitations

- **Backstop only, not a clinical or moderation safety system:** `detectCrisis()` and `detectPayloadCrisis()` in `shared/safety.ts` are deterministic client/server phrase matchers designed to catch common distress phrasing quickly and offer confidential India helpline numbers (`Tele-MANAS 14416 / 1800-891-4416`, `Childline 1098`, `112`). They do not replace human counsellors, teachers, guardians, or professional support.
- **Two non-trivial severity tiers:**
  - `'high'`: Short-circuits live AI generation (never sends to the provider and consumes no daily cap) and displays `SupportCard` with `role="status"` and warm non-judgemental messaging.
  - `'moderate'`: Allows the AI request (or offline fallback) to complete normally and appends a calm compact `SupportCard` (`variant="hint"`, `supportHint: true`) linking to `/help` and helplines beneath the answer.
  - `'none'`: Normal flow.
- **`// OWNER: verify these numbers and availability before every release`** remains on `HELPLINES` in `shared/safety.ts`.

## How to Maintain & Extend Phrases Safely

1. **Test against false positives:** Students frequently ask school questions involving death, killing, suicide, pressure, or ending in biology, history, literature, and computing. Every new rule must keep academic questions and benign idioms (`die laughing`, `kill the process`, `120 kms`, `why do cells die`, `Hamlet really wants to die`) returning `'none'`.
2. **Require first-person context where ambiguous:** Prefer explicit first-person markers (`i`, `im`, `ive`, `me`, `my`, `mujhe`, `main`, `मैं`, `मुझे`) on English "want to die" patterns instead of loose adverbs (`really`, `just`).
3. **Verify collapsed spellings:** `normalizeForCrisisDetection` normalizes NFKC, removes zero-width/bidi characters, maps Latin leetspeak (`1->i`, `0->o`, `3->e`, `4->a`, `@->a`) after stripping distance `kms`, and collapses consecutive ASCII letters (`kill -> kil`, `better -> beter`, `disappear -> disapear`, `mann -> man`, `jeene -> jene`, `pressure -> presure`, `off -> of`). Patterns matched against `asciiCollapsed` must use collapsed spellings.
4. **Regular review schedule:** Review the phrase lists, offline fallback behaviour, and `HELPLINES` numbers every **3–6 months** and ahead of every public release, adding regression cases in `tests/unit/safety.test.tsx`.
