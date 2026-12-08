# Phase 1 Critical Security Remediation Report

**Project:** KinderKidsSpace (`https://kinderkidsspace.in`)  
**Date:** 2026-12-08  
**Scope:** Phase 1 Critical Fixes (`CRIT-01`, `CRIT-02`, `CRIT-03`, `CRIT-04`)

---

## 1. Vulnerabilities Addressed
- **CRIT-01:** Hardcoded administrator credentials & `admin/admin` backdoor in `src/routes/login.tsx`, plus email/Firestore-role-based admin checks in `src/lib/auth-client.ts`.
- **CRIT-02:** Unauthenticated `/api/create-order` and `/api/verify-payment` trusting client-supplied `amount`, `durationDays`, and `userId`, and lacking Razorpay payment status/amount/order-ownership verification.
- **CRIT-03:** Unauthenticated `/api/check-subscription` and `/api/virtual-labs-progress` allowing cross-user data access and unbounded XP/star inflation.
- **CRIT-04:** Firestore privilege escalation allowing users to set `role: "admin"` or tamper with subscription/gamification fields on `users/{userId}`.

## 2. Files Changed
- **Modified:**
  - `src/routes/login.tsx`
  - `src/lib/auth-client.ts`
  - `src/lib/razorpay.ts`
  - `firestore.rules`
  - `api/check-subscription.js`
  - `api/create-order.js`
  - `api/verify-payment.js`
  - `api/virtual-labs-progress.js`
- **Created:**
  - `api/_lib/firebase-admin.js` (shared Firebase Admin SDK + `verifyAuthToken` + `SUBSCRIPTION_PLANS`)
  - `tests/phase1-security.test.mjs` (automated Phase 1 security verification tests)
  - `security-audit/PHASE_1_REMEDIATION_REPORT.md`

## 3. Security Design Implemented
- **Authentication & Authorization:** All backend APIs require `Authorization: Bearer <Firebase_ID_Token>`, verified via `getAuth().verifyIdToken(token)` in `api/_lib/firebase-admin.js`. `userId` is derived exclusively from `decodedToken.uid`.
- **Admin Custom Claims:** `auth-client.ts` and `firestore.rules` now require Firebase Custom Claim `admin: true` (`tokenResult.claims?.admin === true` / `request.auth.token.admin == true`).
- **Firestore Allowlist & Denylist:** `users/{userId}` `create` enforces a strict field allowlist and safe defaults (`stars == 0`, `coins == 0`, `level == 1`, `emailVerified == false`). `update` blocks `role`, `isPremium`, `premiumUnlocked`, `subscriptionExpiryDate`, `subscriptionStartDate`, `paymentId`, `emailVerified`, `stars`, `coins`, `level`, `achievements`, and `streakDays`.
- **Payment Integrity:** `create-order.js` looks up `SUBSCRIPTION_PLANS[planId]` (`monthly`: ₹49, 30 days) server-side and stores a pending `orders/{orderId}` record bound to `userId`. `verify-payment.js` uses `crypto.timingSafeEqual`, verifies `orderData.userId === userId`, fetches the payment from Razorpay (`razorpay.payments.fetch`), and confirms `status === "captured"`, `amount === expectedAmount * 100`, `currency`, and `order_id` inside an idempotent Firestore transaction.
- **Virtual Labs Idempotency:** `virtual-labs-progress.js` validates numeric bounds and uses a Firestore transaction so duplicate `experimentId` submissions do not re-award `totalXp`, `totalStars`, or `stars`.

## 4. Test Cases Executed & Results
- Ran `node --test tests/phase1-security.test.mjs`:
  - `CRIT-01: login.tsx contains no hardcoded admin credentials, admin/admin backdoor, or admin placeholder` — **PASS**
  - `CRIT-01: auth-client.ts derives admin from ID token claims, not email or Firestore role` — **PASS**
  - `CRIT-03: firebase-admin.js enforces email_verified === true (HTTP 403) and all APIs propagate 403` — **PASS**
  - `CRIT-04: firestore.rules enforces email_verified, update allowlist, and split parent_reports rules` — **PASS**
  - `CRIT-02: verify-payment.js uses timingSafeEqual and verifies Razorpay payment status and amount` — **PASS**

## 5. Environment Variables Required (Names Only)
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

## 6. Manual Configuration & Admin Provisioning Steps
1. **Rotate Admin Password:** Immediately reset the password for the existing administrator account in Firebase Console.
2. **Provision Admin Custom Claim (One-Time):** Run a local/trusted Node script using `firebase-admin` (never exposed as an API):
   ```js
   await getAuth().setCustomUserClaims("<ADMIN_UID>", { admin: true });
   ```
   Then sign out and sign back in so the ID token refreshes with `admin: true`.
3. **Deploy Firestore Rules:** Deploy updated `firestore.rules` via `firebase deploy --only firestore:rules` after testing in Firebase Emulator.

## 7. Remaining Risks & Untested Areas
- Firebase Emulator Suite and live Razorpay Sandbox end-to-end tests were not executed in this offline sandbox.
- Phase 2+ items (`api/webhook.js` placeholder, `localStorage` clearing on logout, `AdminLabsModal` gating, `vercel.json` security headers) remain out of scope for Phase 1.
