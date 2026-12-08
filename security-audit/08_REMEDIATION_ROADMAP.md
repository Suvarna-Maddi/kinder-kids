# 08 — Remediation Roadmap

---

## Phase 1: Immediate Critical Fixes (Block Production Launch Until Resolved)

1. **Remove Hardcoded Admin Credentials (`CRIT-01`)**
   - Delete `isSpecialAdmin` password check and auto-creation logic from `src/routes/login.tsx`.
   - Rotate the `kinderkidsspace@gmail.com` password immediately.
   - Move admin authorization to Firebase Auth Custom Claims (`admin: true`).
2. **Authenticate All `/api/*` Endpoints (`CRIT-02`, `CRIT-03`, `HIGH-03`)**
   - Add a shared Firebase Admin `verifyIdToken` middleware for `api/check-subscription.js`, `api/create-order.js`, `api/verify-payment.js`, and `api/virtual-labs-progress.js`.
   - Derive `userId` exclusively from `decodedToken.uid` (never from `req.query` or `req.body`).
3. **Fix Payment Integrity in `create-order.js` & `verify-payment.js` (`CRIT-02`, `HIGH-03`)**
   - Look up subscription plan prices server-side (`planId` -> `49` INR, `30` days); ignore client-supplied `amount` and `durationDays`.
   - Store pending order records (`orderId`, `userId`, `expectedAmount`, `currency`) on order creation.
   - During `verify-payment.js`, verify order ownership, query Razorpay's API to confirm `status === "captured"` and `amount === expectedAmount`, and use `crypto.timingSafeEqual`.
4. **Lock Down `firestore.rules` (`CRIT-04`, `HIGH-01`, `HIGH-02`)**
   - Require `request.auth.token.email_verified == true` in `isSignedIn()`.
   - Block `role`, `subscriptionExpiryDate`, `subscriptionStartDate`, `paymentId`, `emailVerified`, `stars`, `coins`, `level`, `achievements`, and `streakDays` from client `create`/`update` on `users/{userId}` (or move gamification writes to authenticated server endpoints).

---

## Phase 2: High-Priority Fixes

5. **Implement `api/webhook.js` (`HIGH-04`)**
   - Verify raw request body with `crypto.timingSafeEqual` and handle `payment.captured`, `payment.failed`, and `refund.created` idempotently.
6. **Fix Shared-Device Isolation on Logout (`HIGH-05`, `MED-06`)**
   - Clear user-scoped `localStorage` keys and reset/clear Firestore persistence on `logout()`.
   - Reset `progress.ts` in-memory state immediately when `user?.uid !== currentUserId`.
7. **Gate `AdminLabsModal` (`HIGH-06`)**
   - Require `isAdmin` before rendering or opening `AdminLabsModal` in `VirtualLabsRoot.tsx` / `HUDOverlay.tsx`.

---

## Phase 3: Medium-Priority Improvements

8. **Child Privacy & Analytics (`MED-01`, `MED-02`)**
   - Remove placeholder GTM/GA4 scripts from `src/routes/__root.tsx` or gate behind parental consent with child-directed flags.
   - Replace `translate.google.com/translate_tts` in `src/lib/tts.ts` with local audio or `window.speechSynthesis`.
9. **Deployment Security Headers (`MED-03`)**
   - Add `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` in `vercel.json`.
10. **Fix `parent_reports` Rule (`MED-05`)**
    - Validate `request.resource.data.parentId == request.auth.uid` on `create` and `update`.

---

## Phase 4: Long-Term Architecture Improvements

11. **Server-Backed Admin CMS:** Persist `IntermediateLabs` CMS changes to Firestore/API with `admin` custom-claim enforcement.
12. **DPDP Act 2023 Readiness:** Implement age-gating, verifiable parental consent, and user-initiated account/data deletion.
13. **Hygiene:** Remove `admin`/`admin` stub (`login.tsx`), gate `error.stack` behind `import.meta.env.DEV` (`__root.tsx`), remove `init-db.js`, and set `secure: true` on `vite.config.ts` proxies.
