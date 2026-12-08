# 02 — Authentication and Authorization Audit

---

## Findings

### [CRIT-01] Hardcoded Admin Email & Password in Client Bundle
- **Classification:** Confirmed vulnerability
- **Severity:** Critical
- **Affected File:** `src/routes/login.tsx:103-105`, `120-142`
- **Technical Explanation:** The login component hardcodes the special admin email (`kinderkidsspace@gmail.com`) and its plaintext password directly in client-side TypeScript, which is compiled into the public JavaScript bundle.
- **Evidence:**
  ```ts
  // src/routes/login.tsx:103-105
  const isSpecialAdmin =
    formData.email.trim().toLowerCase() === "kinderkidsspace@gmail.com" &&
    formData.password === "[REDACTED]";
  ```
- **Realistic Attack Scenario:** Any user inspects the served JS bundle in DevTools, extracts the email and password, and logs in as the platform administrator.
- **Impact:** Full compromise of the administrator account.
- **Recommended Remediation:** Remove all hardcoded credentials from client code. Manage admin accounts solely via Firebase Auth + Firebase Custom Claims (`admin: true`) set by an Admin SDK script.
- **Verification:** Search built bundle for admin password; confirm `isSpecialAdmin` is removed and custom claims are required.

---

### [CRIT-04] Privilege Escalation to Admin via Mutable Firestore `role` Field
- **Classification:** Confirmed vulnerability
- **Severity:** Critical
- **Affected Files:** `src/lib/auth-client.ts:35`, `firestore.rules:16-31`, `src/features/IntermediateLabs/components/IntermediateLabsRoot.tsx:191, 216`
- **Technical Explanation:** `auth-client.ts` grants `isAdmin = true` if `users/{uid}.role === "admin"`. However, `firestore.rules` does not restrict `role` on `create` or `update` of `users/{userId}`.
- **Evidence:**
  - `src/lib/auth-client.ts:35`: `if (data.role === "admin") setIsAdmin(true);`
  - `firestore.rules:26-28`: Only blocks `['uid', 'email', 'createdAt', 'isPremium', 'premiumUnlocked']` on update.
- **Realistic Attack Scenario:** Any signed-in student calls `updateDoc(doc(db, "users", uid), { role: "admin" })` from the browser console and reloads to unlock `AdminDashboard`.
- **Impact:** Unauthorized access to Admin UI and client-side admin state.
- **Recommended Remediation:** Use Firebase Auth Custom Claims (`request.auth.token.admin == true`) for admin checks and block `role` in `firestore.rules`.
- **Verification:** Attempt `updateDoc` with `{ role: "admin" }` in Firebase Emulator; confirm `PERMISSION_DENIED`.

---

### [HIGH-02] Unverified Email Accounts Retain Active Firebase Session & Sync Firestore
- **Classification:** Confirmed vulnerability
- **Severity:** High
- **Affected Files:** `src/lib/auth-client.ts:51-54`, `src/lib/progress.ts:60-129`, `firestore.rules:6-13`, `src/routes/signup.tsx:86-93`
- **Technical Explanation:** Unverified users are intentionally kept signed into Firebase Auth so they can resend verification emails (`auth-client.ts:51-54`). Meanwhile, `progress.ts` listens to `onAuthStateChanged` without checking `user.emailVerified`, and `firestore.rules` `isSignedIn()` only checks `request.auth != null` (not `request.auth.token.email_verified == true`).
- **Impact:** Unverified accounts can read/write `users/{uid}` in Firestore and trigger `touchStreak()`/`syncToCloud()`.
- **Recommended Remediation:** Require `request.auth.token.email_verified == true` in `firestore.rules` (or sign out unverified users immediately and require re-auth to resend).

---

### [LOW-01] Broken `admin`/`admin` UI Shortcut in Login
- **Classification:** Functional bug / Informational security observation
- **Severity:** Low
- **Affected Files:** `src/routes/login.tsx:95-101, 215`, `src/lib/auth-client.ts:69-72`, `src/components/Layout.tsx:142-144`
- **Technical Explanation:** Entering `admin` / `admin` calls `login("admin_id", "Admin")` and redirects to `/dashboard`. Because `login()` in `auth-client.ts` is an empty no-op and no Firebase Auth session is created, `isAuthenticated` remains `false` and `Layout.tsx` immediately redirects back to `/login`. It is **not** an authentication bypass, but it is dead/misleading code advertised in the UI placeholder (`"parent@example.com or admin"`).
- **Recommended Remediation:** Remove the `admin`/`admin` branch and update the placeholder.

---

### [INFO-01] Client-Only Route Guards
- **Classification:** Missing security control
- **Severity:** Informational
- **Affected Files:** `src/components/Layout.tsx:138-150`, `src/routes/dashboard.tsx`, `src/routes/profile.tsx`
- **Technical Explanation:** Route protection is handled solely in `Layout.tsx` via `useEffect` + `navigate`. Individual routes have no `beforeLoad` guards. Because all sensitive data is fetched client-side from Firestore/API, server-side route guards are less critical than Firestore/API authorization, but `beforeLoad` guards improve UX and prevent flash of protected shells.
