# Security Remediation Report

**Branch:** `remediation/audit-fixes-and-qa`  
**Date:** 2026-12-26  
**Target Scope:** HTTP response headers (`next.config.mjs`), API abuse protection (`/api/analytics`, `/api/contact`), secret hygiene, and safe Report-Only CSP verification.

---

## 1. Content-Security-Policy (Report-Only Verification) (`ISS-07`)

### Configured Policy in `next.config.mjs`
Applied via `Content-Security-Policy-Report-Only` across `source: "/(.*)"` (replacing an earlier draft enforcing header):

```text
default-src 'self';
script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com;
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self' data:;
connect-src 'self' https://vitals.vercel-insights.com;
worker-src 'self' blob:;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none'
```

### Empirical Verification Results
1. **Strict Inline Probe (`remediation-verify.mjs` `cspStrictInlineProbe`):**
   - Simulated dropping `'unsafe-inline'` (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:`) via Chromium response-header interception using `exposeFunction` (zero eval injection) on `/`.
   - Observed **`82` violations**: **`49` `script-src-elem: inline`** (Next.js App Router SSG payload/hydration scripts, `next-themes` pre-paint script, `MOTION_BOOT_SCRIPT`, `<JsonLd />`) and **`33` `style-src-attr: inline`** (component style attributes, Framer Motion / CSS variable positioning).
   - **Conclusion:** Removing `'unsafe-inline'` on a 28-route static SSG Next.js site without per-request nonce SSR middleware (which would opt every route out of static edge caching) would break hydration and pre-paint theme boot. Keeping `'unsafe-inline'` under `Content-Security-Policy-Report-Only` while monitoring telemetry is the correct, safe engineering trade-off.
2. **Configured Report-Only Probe Across `/` and `/playground` (`task-2597` + `remediation-verify.mjs`):**
   - Zero `script-src: inline` or `style-src` violations.
   - Observed one `script-src: eval` Report-Only notice sourced from chunk `8328-286f28b4e0bd9e6b.js` (`Zod v4` `node_modules/zod/v4/core/util.js` calling `try { return Function(""), true } catch { return false }` to feature-detect JIT vs interpreter mode). Because Zod catches the eval block safely and falls back to non-eval validation, functionality, WebGL (`EngineScene`, `SkillsScene`, `GeoScene`), Matter.js, analytics, and `/api/contact` work without errors when `'unsafe-eval'` remains disallowed.
- **Final Status (`ISS-07`):** **PARTIAL** — Safely rolled out and empirically verified in `Content-Security-Policy-Report-Only` mode (`0` functional breaks); promotion to enforcing CSP (with decision on nonce middleware vs `'unsafe-inline'`) awaits owner sign-off.

---

## 2. API Rate Limiting & Helper Consolidation (`ISS-08`)

- **Changes Made:**
  - Created `src/lib/request.ts` exporting shared `clientIp(request)` (reading first entry in `x-forwarded-for` or falling back to `x-real-ip` / `"local"`).
  - Removed duplicated `clientIp` helper from `src/app/api/contact/route.ts` and reused `@/lib/request`.
  - Added per-IP sliding-bucket `rateLimit(\`analytics:\${clientIp(request)}\`, 60, 60_000)` to `GET /api/analytics` (`src/app/api/analytics/route.ts`), returning `429` with `Retry-After` on overflow.
  - Changed `inMemoryStaleCache` in `src/lib/analytics.ts` from a single scalar object to `Map<number, AnalyticsData>` keyed by `days` (`1..90`) so cached responses never serve the wrong window.
- **Verification Evidence (`remediation-verify.mjs`):**
  - Dispatched `62` sequential `GET /api/analytics?days=30` requests with `X-Forwarded-For: 198.51.100.77`:
  - `ok200Count: 60`, `rateLimited429Count: 2`, `retryAfterHeader: "60"`.
- **Final Status (`ISS-08`):** **FIXED**

---

## 3. Production Mismatch, Secrets & Dependency Posture

- **Live Vercel Deployment Mismatch (`BLK-01`):**
  - Probed `https://myportfolio-gilt-xi-63.vercel.app/` (`/` `200`, `/api/analytics` `404`, `x-vercel-id: bom1::cqdmd-1798227147438-efa16443e1c3`) and GitHub Deployments API (latest deployment `7934878012` at `sha: f323e5ec96a5f4fffe31fe59af2345f3bc7f8890`, `2026-11-20T06:17:00Z`). `/api/analytics` and the Visitor Telemetry UI were added in later commits (`3cf7b29`..`c11f415`), proving the live URL has not synced/rebuilt recent `main` commits. Production was not altered per safety rules (`BLOCKED`).
- **Secrets & Env Hygiene:** Verified `RESEND_API_KEY` and `VERCEL_API_TOKEN` are never imported in client bundles, `.env.local` remains untracked by `.gitignore`, and `.env.example` contains empty placeholders.
- **Dependency Advisories (`REC-02`):** Prior baseline `npm audit` noted `10` transitive dev/tooling advisories (`eslint` / `@typescript-eslint` toolchain) and `0` direct runtime production dependency vulnerabilities; left untouched to avoid destabilizing ESLint 8 config without explicit approval (`OPEN` / Deferred).
