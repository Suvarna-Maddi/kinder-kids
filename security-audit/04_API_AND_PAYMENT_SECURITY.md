# 04 — API and Payment Security Audit

---

## 1. Endpoint Inventory

No TanStack Start `createServerFn` or server API routes exist in `src/`. All backend endpoints are Vercel Serverless Functions in `api/`:

| Endpoint | Methods | Auth Check | Input Validation |
|---|---|---|---|
| `api/check-subscription.js` | `GET`, `POST` | None | Checks `!userId` only |
| `api/create-order.js` | `POST` | None | Checks `!amount \|\| typeof amount !== "number"` |
| `api/verify-payment.js` | `POST` | None | Checks required fields present; no type/range checks |
| `api/virtual-labs-progress.js` | `GET`, `POST` | None | Checks `!userId` only |
| `api/webhook.js` | `POST` | Webhook HMAC | Checks `x-razorpay-signature` header |

---

## 2. Findings

### [CRIT-02] Unauthenticated `/api/verify-payment` with No Amount or Order-Ownership Verification
- **Classification:** Confirmed vulnerability
- **Severity:** Critical
- **Affected File:** `api/verify-payment.js:57-138`
- **Technical Explanation:**
  1. **No Authentication:** Trusts `userId` from `req.body` (line 61) without verifying a Firebase ID token.
  2. **Client-Controlled Duration:** Trusts `req.body.durationDays` (line 92: `req.body.durationDays || 30`), allowing an attacker to pass `durationDays: 36500` (100 years).
  3. **No Amount or Status Verification:** Verifies the HMAC-SHA256 signature of `razorpay_order_id|razorpay_payment_id`, but **never queries Razorpay's API** to confirm the order's actual paid amount, currency, or `captured` status.
  4. **No Order Ownership:** Does not verify that `razorpay_order_id` was created for `userId`.
- **Realistic Attack Scenario:** An attacker creates a ₹1 order (via `api/create-order.js`), pays ₹1, and submits the valid signature to `api/verify-payment.js` with `durationDays: 36500` for any `userId`, unlocking 100 years of Premium for ₹1.
- **Recommended Remediation:** Require Firebase ID Token (`Authorization: Bearer <token>`) and derive `userId` from `decodedToken.uid`. Store expected `amount`, `currency`, `userId`, and `planId` on order creation, and fetch the payment/order from Razorpay's server API during verification to confirm `status === "captured"` and `amount === expectedAmount`. Ignore client `durationDays`.

---

### [CRIT-03] Unauthenticated `/api/check-subscription` and `/api/virtual-labs-progress`
- **Classification:** Confirmed vulnerability
- **Severity:** Critical
- **Affected Files:** `api/check-subscription.js:54-99`, `api/virtual-labs-progress.js:26-84`
- **Technical Explanation:** Both endpoints accept an arbitrary `userId` in `req.query` or `req.body` with zero authentication.
  - `check-subscription.js` leaks `expiryDate`, `subscriptionStartDate`, and `paymentId` for any `userId`, and mutates Firestore to revoke expired subscriptions.
  - `virtual-labs-progress.js` allows any unauthenticated caller to read (`GET`) or arbitrarily inflate (`POST`) `totalXp`, `totalStars`, `stars`, `completedExperiments`, and `unlockedBadges` for any `userId`. Repeated `POST` calls for the same `experimentId` infinitely increment `stars` and `totalXp` (no idempotency).
- **Recommended Remediation:** Authenticate all requests with `admin.auth().verifyIdToken(token)`, use `decodedToken.uid`, validate numeric ranges, and enforce idempotency per `experimentId`.

---

### [HIGH-03] Unauthenticated `/api/create-order` with Client-Controlled Amount
- **Classification:** Confirmed vulnerability
- **Severity:** High
- **Affected File:** `api/create-order.js:9-29`
- **Technical Explanation:** Accepts `amount` directly from `req.body` without authentication, positive-number validation, or server-side plan pricing.
- **Recommended Remediation:** Require Firebase ID Token, accept a `planId` (e.g., `"monthly"`), and look up the price (`49` INR) server-side.

---

### [HIGH-04] Razorpay Webhook Handler Is an Unimplemented Placeholder
- **Classification:** Missing security control
- **Severity:** High
- **Affected File:** `api/webhook.js:21-45`
- **Technical Explanation:** `api/webhook.js` verifies `x-razorpay-signature` over `JSON.stringify(req.body)` (which can differ from raw request bytes) and then only logs `eventType` and returns `200 { status: "ok" }`. It does not handle `payment.captured`, `payment.failed`, or `refund.created`.
- **Recommended Remediation:** Read raw body bytes for HMAC verification, use `crypto.timingSafeEqual`, and implement idempotent Firestore state transitions for captured/failed/refunded events.

---

### [MED-04] Non-Constant-Time Signature Comparison
- **Classification:** Potential vulnerability / Hardening
- **Severity:** Medium
- **Affected Files:** `api/verify-payment.js:81`, `api/webhook.js:33`
- **Technical Explanation:** Uses `===` / `!==` instead of `crypto.timingSafeEqual` for HMAC hex digest comparison.
- **Recommended Remediation:** Convert hex digests to `Buffer` and compare with `crypto.timingSafeEqual` after length check.
