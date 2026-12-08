# 07 — Security Test Evidence

---

## 1. Tests Executed

| Test ID | Objective | Environment | Steps Performed | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TEST-01` | Static TypeScript type-check | Local Windows PowerShell (sandboxed, offline) | Ran `npx tsc --noEmit` | Type-check completes with 0 errors | Failed with `npm error code E403` (sandbox blocks network access to `registry.npmjs.org` to fetch `tsc`) | **Not Tested (Blocked by Sandbox)** |
| `TEST-02` | Dependency vulnerability audit | Local Windows PowerShell (sandboxed, offline) | Ran `npm audit --json` | JSON vulnerability report from npm registry | Failed with `403 Forbidden - POST https://registry.npmjs.org/-/npm/v1/security/audits/quick` | **Not Tested (Blocked by Sandbox)** |
| `TEST-03` | Static code & pattern search | Local workspace | Inspected all auth, Firestore rules, API endpoints, CMS, privacy, and deployment files; searched for `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, `localStorage`, `createServerFn` | Identify all security-relevant code paths with exact line numbers | Completed across all targeted files | **Pass (Static Review)** |

---

## 2. Untested Areas & Limitations

1. **Firebase Emulator Suite:** Not executed; `firestore.rules` findings are based on static rule inspection.
2. **Live API / Payment / Auth Flows:** Not executed per strict audit rules (no testing against production accounts, databases, or live Razorpay transactions).
3. **Dependency CVEs (`npm audit`):** Could not be verified due to offline sandbox policy (`403 Forbidden`).
4. **Deployed HTTP Headers:** Could not be probed against `https://kinderkidsspace.in` per audit rules; `vercel.json` was inspected statically.
