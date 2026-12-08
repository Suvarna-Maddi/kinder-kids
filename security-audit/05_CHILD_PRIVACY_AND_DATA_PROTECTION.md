# 05 — Child Privacy and Data Protection Audit

---

## 1. Personal Data Inventory

| Data Category | Fields Collected | Storage Location |
|---|---|---|
| Account & Identity | `uid`, `name`, `email`, `phone_number`, `gender` (`boy`/`girl`) | Firebase Auth + Firestore `users/{uid}` (`src/routes/signup.tsx:69-83`) |
| Learning & Gamification | `stars`, `coins`, `level`, `streakDays`, `longestStreak`, `lettersLearned`, `numbersLearned`, `tablesCompleted`, `gamesCompleted`, `badges`, `virtualLabsProgress` | Firestore `users/{uid}` + `localStorage` |
| Payment & Subscription | `paymentId`, `subscriptionStartDate`, `subscriptionExpiryDate`, `isPremium`, `payments/{orderId}` | Firestore `users/{uid}` & `payments/{orderId}` |
| Local Preferences & History | `lp.settings.v1`, `kks_virtuallabs_*`, `kks_inter_*`, quiz/best-time history | Browser `localStorage` |

---

## 2. Child Privacy & Parental Controls Assessment

1. **Age Collection / Verification:** The signup flow (`src/routes/signup.tsx`) does **not** collect age or date of birth, nor does it distinguish between a parent and a child signing up.
2. **Parental Consent Workflow:** There is **no** verifiable parental consent mechanism. The login placeholder (`"parent@example.com or admin"`) suggests parent accounts, but any child can register directly.
3. **Parental Controls & Oversight:** `firestore.rules:55-57` defines `parent_reports/{reportId}`, but no UI or API implements parental dashboards, consent management, or privacy controls.
4. **Account Deletion & Data Retention:** `firestore.rules:30` explicitly sets `allow delete: if false;` on `users/{userId}`, and there is no in-app account deletion or data export feature.
5. **Leaderboards:** `firestore.rules:38-41` defines `leaderboards`, but it is currently unused in `src/`.

---

## 3. Findings

### [MED-01] Unconditional GTM & GA4 Scripts Without Consent or Child-Directed Flags
- **Classification:** Privacy / compliance concern
- **Severity:** Medium
- **Affected File:** `src/routes/__root.tsx:204-235`
- **Technical Explanation:** `RootShell` unconditionally injects Google Tag Manager (`GTM-XXXXXXX`) and Google Analytics 4 (`G-XXXXXXXXXX`) on every page load without user/parental consent, `allow_google_signals: false`, or child-directed treatment flags. Placeholder IDs are also present.
- **Recommended Remediation:** Remove placeholder tracking scripts or gate analytics behind explicit parental consent with child-safe configuration (no ad personalization / Google signals).

---

### [MED-02] Unofficial Google Translate TTS Endpoint Receiving Child-Triggered Text
- **Classification:** Privacy / reliability concern
- **Severity:** Medium
- **Affected File:** `src/lib/tts.ts:8, 25-31`
- **Technical Explanation:** `speakLanguage` sends text queries to `https://translate.google.com/translate_tts?ie=UTF-8&tl=te-IN&client=tw-ob&q=...`, exposing client IP, Referer, and User-Agent to an undocumented third-party endpoint. (Note: `src/lib/speechEngine.ts` and `src/features/VirtualLabs/utils/voiceNarrator.ts` use browser-native `window.speechSynthesis`.)
- **Recommended Remediation:** Use pre-generated local audio files (`public/sounds/telugu/`) or browser-native `window.speechSynthesis` exclusively.

---

### [HIGH-05] Shared-Device Data Leakage (IndexedDB + Unscoped `localStorage`)
- **Classification:** Confirmed vulnerability / Privacy risk
- **Severity:** High
- **Affected Files:** `src/lib/firebase.ts:62-69`, `src/lib/auth-client.ts:74-81`, `src/lib/settings.ts:11`, `src/features/VirtualLabs/VirtualLabsRoot.tsx:80-92`, `src/features/IntermediateLabs/context/IntermediateContext.tsx:23-29`
- **Technical Explanation:**
  - `firebase.ts` enables `browserLocalPersistence` and `persistentLocalCache` (IndexedDB).
  - `auth-client.ts:74-81` (`logout()`) only calls `firebaseSignOut(auth)` and redirects to `"/"`. It does **not** clear `localStorage` keys (`kks_virtuallabs_*`, `kks_inter_*`, `lp.settings.v1`, quiz history) or terminate/clear Firestore's IndexedDB cache (`clearIndexedDbPersistence`).
- **Recommended Remediation:** Key all `localStorage` entries by `uid` (or clear user-specific keys on logout) and clear/isolate Firestore local persistence on explicit sign-out on shared devices.

---

### [MED-06] In-Memory Cross-Account Race in `progress.ts`
- **Classification:** Potential vulnerability / Functional bug
- **Severity:** Medium
- **Affected File:** `src/lib/progress.ts:61-128`
- **Technical Explanation:** If `onAuthStateChanged` transitions directly from User A to User B without a full page reload, `currentUserId` is updated to User B (`line 68`) before `state` and `isLoadedFromCloud` are reset (only reset in the `else` branch at `lines 123-125`). Any `set()` before User B's snapshot arrives writes User A's progress to User B's Firestore document.
- **Recommended Remediation:** Reset `state = { ...DEFAULTS }` and `isLoadedFromCloud = false` immediately whenever `user?.uid !== currentUserId`.

---

### 4. Indian Privacy Requirements (DPDP Act, 2023 & DPDP Rules, 2025)
- *Technical observation (not legal advice):* Under India's Digital Personal Data Protection Act, 2023 (and draft/notified DPDP Rules, 2025), processing personal data of children (under 18) typically triggers requirements for verifiable parental consent, prohibition of behavioral tracking/targeted advertising directed at children, and data erasure/retention mechanisms.
- Currently, KinderKidsSpace lacks age-gating, verifiable parental consent, and user-initiated account deletion. Legal counsel should review applicable commencement dates and exact obligations for `kinderkidsspace.in`.
