# 03 — Firestore Security Audit

---

## 1. Collection Inventory

| Collection | Client Access (`firestore.rules`) | Server Access (Admin SDK) |
|---|---|---|
| `users/{userId}` | Owner read/create/update (with partial field restrictions); delete `false` | `api/check-subscription.js`, `api/verify-payment.js`, `api/virtual-labs-progress.js` |
| `payments/{orderId}` | Default deny (no match block) | `api/verify-payment.js` |
| `leaderboards/{doc}` | Signed-in read; write `false` | None |
| `achievements/{doc}` | Signed-in read; write `false` | None |
| `rewards/{doc}` | Signed-in read; write `false` | None |
| `parent_reports/{reportId}` | Signed-in read/write if `resource.data.parentId == request.auth.uid` | None |
| `subscriptions/{subId}` | Signed-in read if `resource.data.userId == request.auth.uid`; write `false` | None |

---

## 2. Findings

### [HIGH-01] Unprotected Gamification, Verification & Subscription Fields in `users/{userId}`
- **Classification:** Confirmed vulnerability
- **Severity:** High
- **Affected File:** `firestore.rules:16-31`
- **Technical Explanation:**
  - On `create` (lines 21–23): only `uid == userId` and `isPremium != true` are checked. A user can create their doc with `premiumUnlocked: true`, `role: "admin"`, `stars: 999999`, `coins: 999999`, `level: 99`, `subscriptionExpiryDate: <future>`, `emailVerified: true`.
  - On `update` (lines 26–28): only `['uid', 'email', 'createdAt', 'isPremium', 'premiumUnlocked']` are blocked. A user can freely modify `role`, `subscriptionExpiryDate`, `subscriptionStartDate`, `paymentId`, `emailVerified`, `stars`, `coins`, `level`, `achievements`, and `streakDays`.
- **Recommended Remediation:** Restrict `create` to an explicit allowlist of initial fields with default values (`stars == 0`, `coins == 0`, `role == 'student'`, `isPremium == false`). Restrict `update` to safe profile fields, or move gamification/subscription writes to authenticated server endpoints.

---

### [MED-05] `parent_reports/{reportId}` Rule Blocks Create & Allows `parentId` Tampering
- **Classification:** Confirmed vulnerability / Functional bug
- **Severity:** Medium
- **Affected File:** `firestore.rules:55-57`
- **Technical Explanation:** `allow read, write: if isSignedIn() && resource.data.parentId == request.auth.uid;` checks `resource.data` (which is `null` on `create`, blocking all creates) and does not check `request.resource.data.parentId == request.auth.uid` on `update` (allowing a parent to reassign `parentId` to another user).
- **Recommended Remediation:** Split into `read, delete` (checking `resource.data.parentId == request.auth.uid`) and `create, update` (checking `request.resource.data.parentId == request.auth.uid`).

---

### [INFO-02] Client-Side `progress.ts` & `login.tsx` Writes Conflict with `firestore.rules`
- **Classification:** Functional bug
- **Severity:** Informational
- **Affected Files:** `src/lib/progress.ts:143`, `src/routes/login.tsx:132-138`
- **Technical Explanation:**
  - `login.tsx:132-138` (`isSpecialAdmin` auto-create) omits `uid` and sets `isPremium: true`, which violates `firestore.rules:21-23`.
  - `progress.ts:143` includes `isPremium: state.isPremium` in `updateDoc`. When `kinderkidsspace@gmail.com` has `isPremium` forced to `true` in memory (`progress.ts:95`) while Firestore has `false`, `affectedKeys()` includes `'isPremium'` and Firestore rejects the entire progress update.
