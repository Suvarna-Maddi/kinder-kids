# 06 — Frontend, CMS, and Deployment Security Audit

---

## 1. Admin & Intermediate Labs CMS Security

### [HIGH-06] `AdminLabsModal` Accessible Without Admin Authorization
- **Classification:** Confirmed vulnerability (client-side)
- **Severity:** High
- **Affected Files:** `src/features/VirtualLabs/VirtualLabsRoot.tsx:171, 408, 472-474`, `src/features/VirtualLabs/components/HUDOverlay.tsx:239-251`, `src/features/VirtualLabs/components/AdminLabsModal.tsx`
- **Technical Explanation:** `HUDOverlay.tsx` renders a profile avatar button titled `"Student Profile & Settings"` that invokes `onOpenAdmin()`, opening `AdminLabsModal` with zero `isAdmin` check. (Currently `AdminLabsModal` only mutates ephemeral React state and shows hardcoded analytics, so remote data is not affected.)
- **Recommended Remediation:** Gate `AdminLabsModal` behind `isAdmin` or separate student settings from admin controls.

### [INFO-03] `IntermediateLabs` Admin CMS Persists Only to `localStorage`
- **Classification:** Architectural observation
- **Severity:** Informational
- **Affected Files:** `src/features/IntermediateLabs/components/AdminDashboard.tsx`, `src/features/IntermediateLabs/context/IntermediateContext.tsx:23-29, 90-112, 166-172`
- **Technical Explanation:** All board/experiment/mapping CRUD operations in `AdminDashboard` write only to `localStorage` (`kks_inter_admin_boards_v2`, `kks_inter_admin_exps_v6`, `kks_inter_admin_maps_v6`). Changes do not persist to Firestore or affect other users.

---

## 2. Frontend Security

- **XSS (`dangerouslySetInnerHTML`, `innerHTML`, `eval`):**
  - `innerHTML`: 0 matches. `eval(`: 0 matches. `window.open`: 0 matches.
  - `dangerouslySetInnerHTML`: 3 matches — `src/routes/__root.tsx:206, 217` (static GTM/GA4 scripts) and `src/components/ui/chart.tsx:73` (shadcn/ui `<style>` tag for chart CSS variables).
- **External Links (`target="_blank"`):** 1 match in `src/features/IntermediateLabs/framework/biology/BiologyLabShell.tsx:240`, which properly includes `rel="noopener noreferrer"`.

### [LOW-02] Stack Trace Disclosure in `ErrorComponent`
- **Classification:** Missing security control / Hardening
- **Severity:** Low
- **Affected File:** `src/routes/__root.tsx:53-58`
- **Technical Explanation:** `ErrorComponent` renders `error.message` and `error.stack` directly in the DOM, which can expose internal file paths and implementation details in production.
- **Recommended Remediation:** Gate `error.stack` behind `import.meta.env.DEV`.

---

## 3. Vercel, Deployment & Configuration

### [MED-03] Missing HTTP Security Headers in `vercel.json`
- **Classification:** Missing security control
- **Severity:** Medium
- **Affected File:** `vercel.json:1-29`
- **Technical Explanation:** `vercel.json` only sets `Content-Type` and `Cache-Control` for `/sitemap.xml` and `/robots.txt`. It omits `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (clickjacking protection), `Referrer-Policy`, and `Permissions-Policy`.
- **Recommended Remediation:** Add a `headers` rule for `/(.*)` in `vercel.json` with standard security headers.

### [LOW-03] Hardcoded Local MySQL Credentials in `init-db.js`
- **Classification:** Hardening recommendation
- **Severity:** Low
- **Affected File:** `init-db.js:4-9`
- **Technical Explanation:** Legacy/local script hardcodes `host: "localhost"`, `port: 3307`, `user: "root"`, `password: "root"`.
- **Recommended Remediation:** Remove `init-db.js` if unused, or read credentials from environment variables.

### [LOW-04] Dev Proxy `secure: false` in `vite.config.ts`
- **Classification:** Hardening recommendation
- **Severity:** Low
- **Affected File:** `vite.config.ts:23, 34`
- **Technical Explanation:** `/edge-tts-ws` and `/google-tts` dev proxies disable TLS certificate verification (`secure: false`).
- **Recommended Remediation:** Set `secure: true` for external HTTPS/WSS proxies.
