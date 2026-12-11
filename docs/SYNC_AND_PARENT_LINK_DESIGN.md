# Design Note: Cross-Device Sync & Parent/Teacher Progress Link

**Status:** Design proposal only (NOT implemented in code).  
**Interim Solution (Implemented in Phase 7):** Local-first JSON Export/Import on `/settings` (`exportLearnerBackup()` / `parseLearnerBackup()` / `applyLearnerBackup()` in `src/lib/storage.ts`).

---

## 1. Context & Constraints

स्वYAM currently operates as a **zero-login, offline-first PWA** whose primary users are Indian school students (Classes 8–12, largely minors aged 13–18), often on low-bandwidth mobile connections or shared home/cyber-café computers.

Because Phase 7 already added schema-versioned (`CURRENT_STORAGE_SCHEMA_VERSION = 2`) JSON progress backup Export/Import with strict key whitelisting, a `2 MB` size limit, overwrite confirmation, and strict exclusion of `swayam-preferences` and `geminiApiKeyOptional`, learners can already carry their progress between devices using an exported file without a backend database or user accounts.

Both QR/transfer-code sync and parent/teacher reporting introduce server state, identity boundaries, and child-privacy obligations that cannot be solved safely in client-only code.

---

## 2. QR / Transfer-Code Device Sync — Options & Risks

### Options

1. **Zero-Knowledge Ephemeral Ciphertext Relay (`POST /api/sync`, TTL 5–10 minutes)**
   - **Flow:** Sender exports learner keys JSON (strictly excluding `geminiApiKeyOptional`), generates a random symmetric key (e.g., 128-bit Web Crypto AES-GCM key), encrypts the payload in the browser, uploads `{ ciphertext, iv, version }` to an expiring key-value store (e.g., Redis with hard TTL), and receives a short lookup ID. Both the lookup ID and encryption key sit inside the QR URL fragment (`#k=...`), never sent in HTTP requests. Receiver scans the QR code (or enters code + passphrase), downloads the ciphertext once, decrypts locally, previews key counts, and asks confirmation before overwriting.
   - **Pros:** Server sees only encrypted bytes and cannot inspect student study records; automatically expires; minimal UX friction.
   - **Cons:** Requires durable server storage (Upstash/KV) with strict memory/payload quotas, single-use atomic delete (`GETDEL`), and aggressive rate limiting.

2. **Direct Peer-to-Peer Transfer (WebRTC DataChannel via QR Signaling)**
   - **Flow:** Both devices stay online simultaneously and exchange WebRTC SDP offers via a short-lived signaling relay, transferring the JSON backup peer-to-peer.
   - **Pros:** Progress blob never touches a cloud store.
   - **Cons:** Both devices must be awake side by side; unreliable across Indian mobile carrier CG-NAT and school firewalls without paid TURN relays.

3. **Authenticated Cloud Account Sync**
   - **Pros:** Continuous multi-device background merge.
   - **Cons:** Eliminates स्वYAM's zero-login simplicity, requires PII collection (phone/email), password/OTP abuse defense, and verifiable guardian consent workflows for minors.

### Key Risks (QR / Transfer-Code Sync)

- **Brute-force guessing of short human-entered codes:** Short 6–8 character codes without high-entropy key derivation or strict per-IP/global throttling can be enumerated by attackers.
- **QR eavesdropping on shared screens:** In school labs or cyber cafés, someone photographing a QR on screen could clone the transfer if codes aren't one-time-use and short-lived.
- **Accidental secret leakage:** If preferences (`geminiApiKeyOptional`) are ever bundled, a student's paid/personal API key could be copied onto a public computer.
- **Blind overwrite / data loss:** Moving back and forth between devices without per-key conflict resolution can overwrite newer quiz scores or spaced-repetition schedules unless export preview + confirmation is enforced.

---

## 3. Parent / Teacher Progress Link — Options & Risks

### Options

1. **Revocable Opt-In Aggregate Snapshot Link (`POST /api/share-summary`)**
   - **Flow:** Learner explicitly chooses to generate a read-only summary card (completed chapter count, quiz score percentages, daily streak count, weekly planner completion rate) stored behind an unguessable capability token with expiration and a one-click "Revoke" button.
   - **Pros:** Zero student login required; minimizes exposed surface by sharing counts/percentages only.
   - **Cons:** Requires backend persistence for snapshot storage/revocation, plus clear age-appropriate framing so minors understand what is visible.

2. **Client-Generated Printable / Shareable Progress Digest (Zero Backend)**
   - **Flow:** Browser renders a clean, printable summary card / PDF (`window.print()`) or signed summary file containing only aggregate scores/chapters, which the learner shares directly (e.g., via WhatsApp/email or print).
   - **Pros:** Zero server database, zero persistent URL risk, full user control at share time.
   - **Cons:** Static point-in-time snapshot rather than live dashboard updates.

3. **Full Teacher/Classroom Portal with Role Accounts**
   - **Pros:** Roster management, assignment tracking, audit trails.
   - **Cons:** Heavy backend + RBAC complexity and immediate legal/compliance triggers for storing minors' educational records.

### Key Risks (Parent / Teacher Link)

- **Privacy & Trust Risks for Minors (Chat/Mistakes Exposure):** Students use Sarthi AI Tutor to ask sensitive, hesitant, or personal questions (including academic struggles or distress). **Raw AI chat logs, search history, lesson free-text notes, uploaded marksheet images, and unredacted mistake texts must NEVER be exposed through a parent/teacher link.**
- **Regulatory Compliance (India DPDP Act / Child Data Rules):** Storing identifiable minor study records tied to persistent links/accounts triggers verifiable parental/guardian consent, purpose limitation, retention limits, and right-to-erasure obligations.
- **Unauthenticated Capability URL Leakage:** Any "magic URL" shared over messaging apps can be forwarded, cached in browser previews/bots (`og:` crawlers), or remain accessible after a course ends unless tokens are high-entropy (`>= 128` bits), non-indexable (`noindex, nofollow`), short-lived, and revocable.
- **Shared Device Abuse:** On a shared home/café browser without login, another user could read local progress if session reset wasn't used, or generate/revoke links without the learner's intent.

---

## 4. Recommended Path Forward

1. **Near term:** Continue relying on **Phase 7 JSON Export/Import** in `/settings` (offline-capable, `geminiApiKeyOptional`-excluded, schema-validated, zero server PII) plus printable summaries for teacher/parent check-ins.
2. **If QR/transfer sync is prioritized later:** Build **Option 2.1 (Zero-Knowledge Ephemeral Ciphertext Relay)** with AES-GCM encryption in client Web Crypto, key stored strictly in URL fragment (`#k=...`), 5-minute TTL, single-read atomic deletion, `geminiApiKeyOptional` forced off-payload, and Upstash rate limits.
3. **If parent/teacher reporting is prioritized later:** Start with **Option 3.2 (Client-Generated Printable Digest)**, and only add **Option 3.1 (Revocable Aggregate Snapshot Link)** after legal/DPDP review confirming verifiable guardian consent and excluding all chat/note/photo fields by schema enforcement.
