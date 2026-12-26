# Preview Deployment & External QA Report

**Report Date:** 2026-12-26  
**Repository:** `shivamsinghsp/Manifesto`  
**Branch:** `remediation/audit-fixes-and-qa` (`1d0dd157c36c29a05c175d83c4ae9cafed01c0ac`)  
**Base Branch:** `main` (`c11f415` — untouched locally and remotely)  
**Production URL (Untouched):** `https://myportfolio-gilt-xi-63.vercel.app/` (verified `2026-12-26` live: `/` `200`, `/api/analytics` `404`, latest GitHub deployment `7934878012` @ `f323e5ec96a5f4fffe31fe59af2345f3bc7f8890`, `2026-11-20T06:17:00Z`)

---

## 1. Preview Deployment URL

- **Status:** **BLOCKED — NO PREVIEW URL CREATED YET**
- **Exact Blocker Reasons:**
  1. Per strict safety rules, `remediation/audit-fixes-and-qa` has **not** been pushed to `origin` (`git ls-remote --heads origin remediation/audit-fixes-and-qa` returned empty).
  2. Vercel CLI (`Vercel CLI 62.1.0`) is currently unauthenticated (`vercel whoami` returned `"The specified token is not valid. Use vercel login to generate a new token."`), `.vercel/` does not exist locally, and Vercel Dashboard access is not available in this session.
  3. Two audit-report documentation files (`AUDIT_REPORTS/MASTER_ISSUE_REGISTER.md` modified; `AUDIT_REPORTS/FINAL_PRE_DEPLOYMENT_REVIEW.md` + `AUDIT_REPORTS/PREVIEW_DEPLOYMENT_QA_REPORT.md` untracked) remain uncommitted awaiting explicit owner approval. Application source code (`next.config.mjs`, `src/`, `tests/`) is **100% unmodified** since `1d0dd15`.

---

## 2. Deployment Commit SHA

- **Local Remediation Commit (Verified via `git rev-parse HEAD`):** `1d0dd157c36c29a05c175d83c4ae9cafed01c0ac` (`1d0dd15`)
- **Deployed Preview Commit SHA:** **BLOCKED / NOT TESTED** (no Preview deployment exists yet)
- **Live Production Commit SHA (Verified Read-Only):** `f323e5ec96a5f4fffe31fe59af2345f3bc7f8890` (`2026-11-20T06:17:00Z`, GitHub deployment ID `7934878012`) — confirms automatic Git→Vercel deployment has not synced `c11f415` (`main`) or any newer commit.

---

## 3. Environment Configuration Status (Secrets Never Exposed)

### A. Local Workspace `.env.local` Key Presence (Boolean Check Only)
Checked `.env.local` for key names only; **no values inspected or printed**:

| Variable Name | Local `.env.local` Status | Required For |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **SET_LOCALLY** | Canonical URLs, sitemap, robots, OG metadata |
| `RESEND_API_KEY` | **SET_LOCALLY** | Contact form server email dispatch (`POST /api/contact`) |
| `CONTACT_FROM_EMAIL` | **SET_LOCALLY** | Resend sender address |
| `CONTACT_TO_EMAIL` | **SET_LOCALLY** | Portfolio owner inbox recipient |
| `VERCEL_API_TOKEN` | **NOT_SET_LOCALLY** | `/api/analytics` upstream Vercel Web Analytics fetch |
| `VERCEL_PROJECT_ID` | **NOT_SET_LOCALLY** | Target Vercel project ID for `/api/analytics` |
| `VERCEL_TEAM_ID` | **NOT_SET_LOCALLY** | Optional Vercel team scope for `/api/analytics` |

### B. Vercel Dashboard **Preview** Scope Status
- **Status:** **BLOCKED** — Vercel Dashboard / authenticated `vercel env ls preview` is unavailable until `vercel login` or Dashboard access is granted. Production environment variables remain untouched.

---

## 4. Route-Wise Verification (Local Baseline `1d0dd15` vs Pending Preview URL)

All `12` primary routes (`/` + `/work` + 5 `/work/[slug]` case studies + `/experience` + `/about` + `/playground` + `/contact` + `/resume`), `/api/analytics`, `/api/contact`, `/opengraph-image`, `/twitter-image`, `/work/[slug]/opengraph-image`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/resume.pdf`, and 308 redirects already **PASSED locally** against `next build` + `next start` (`1d0dd15`, Playwright `63` passed / `5` skipped / `0` failed, plus 7-width Chromium `0 px` overflow verification).

Remote Preview URL verification remains **BLOCKED / NOT TESTED** until a Preview URL exists:

| Target Route / Feature on Preview URL | Local `1d0dd15` Status | Preview URL Status | Notes |
| --- | --- | --- | --- |
| `/` (`HeroCanvas`, `WorkAssistant` Dark/Light, `SkillsSection`) | **PASS** | **BLOCKED** | Awaiting Preview URL |
| `/work` & `5 × /work/[slug]` (images, fonts, SectionNav, diagrams) | **PASS** | **BLOCKED** | Awaiting Preview URL |
| `/experience`, `/about`, `/resume`, `/resume.pdf` | **PASS** | **BLOCKED** | Awaiting Preview URL |
| `/playground` (`GeoLab` 3D/2D fallback, RBAC, ATS, QA, Rate Limiter) | **PASS** | **BLOCKED** | Awaiting Preview URL |
| `/contact` (client validation UI, Copy button touch target) | **PASS** | **BLOCKED** | Awaiting Preview URL |
| Dynamic OG images (`/opengraph-image`, `/twitter-image`, `/work/[slug]/opengraph-image`) | **PASS** (`#FF5E1F` verified in build) | **BLOCKED** | Confirm `#FF5E1F` OG PNGs render on Preview edge |
| `/robots.txt` & `/sitemap.xml` | **PASS** | **BLOCKED** | Confirm `Host`/canonical on Preview |
| Dark & Light Themes + Mobile Navigation (`<=768px`) + `0 px` Responsive | **PASS** (`320–1920 px`) | **BLOCKED** | Re-smoke on real Preview edge |
| WebGL Initialization & Context-Loss Fallbacks | **PASS** (SwiftShader local) | **BLOCKED** | Confirm on real client GPU + Preview bundle |

---

## 5. API Test Results

| Endpoint | Local `1d0dd15` Verification | Preview URL Status | Production Live Check (`2026-12-26`) |
| --- | --- | --- | --- |
| `GET /api/analytics?days=30` | **PASS** (`200`, plus `60 × 200` + `2 × 429` with `Retry-After: 60` burst test) | **BLOCKED** (No Preview URL) | **FAIL / STALE (`404`)** on live `f323e5e` |
| `POST /api/contact` (validation `400`, payload cap `413`, honeypot silent `200`, `GET 405`) | **PASS** (Vitest + Playwright E2E) | **BLOCKED** (No Preview URL) | Untouched (`405` expected on `GET`) |
| `POST /api/contact` (live Resend email send) | **NOT TESTED** in regression (skipped per Rule 11) | **BLOCKED / SKIPPED** (No real emails without explicit approval) | Untouched |

---

## 6. Lighthouse Scores

| Run Target | Status | Recorded Metrics / Thresholds | Notes |
| --- | --- | --- | --- |
| **Lighthouse Desktop (`/`)** | **NOT TESTED / BLOCKED** | Targets: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` | Standalone `lighthouse` CLI not run locally; requires Preview URL + external run |
| **Lighthouse Mobile (`/`)** | **NOT TESTED / BLOCKED** | Targets: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` | Local loopback `PerformanceObserver` lab runs (`07_PERFORMANCE_AUDIT.md`) are not substitutes for throttled CDN Lighthouse |
| **Lighthouse Mobile (`/playground`)** | **NOT TESTED / BLOCKED** | Measure Three.js `GeoScene` lazy mount & TBT on 4G mobile throttling | Pending Preview URL |

---

## 7. Accessibility Findings

- **Local Remediation & Verification Status:** **PASS (Local Checks)** — `ISS-01` & `ISS-02` (`WorkAssistant` Dark/Light contrast & button states), `ISS-03` (`GeofencingLab` arrow-key `e.preventDefault()`, visible SVG focus ring, `aria-valuetext`), `ISS-05` (hide `"DRAG TO ROTATE"` on WebGL loss), `ISS-06` (`min-h-[40px]` standalone controls), and `ISS-13` (`WavingLandingModal` `aria-hidden="true"` + focus ring) verified passing via Playwright (`63 / 63`) and Chromium probes (`ACCESSIBILITY_VERIFICATION.md`).
- **Automated `axe-core` WCAG 2.2 AA Scan (`@axe-core/cli` on Preview URL):** **NOT TESTED / BLOCKED** — `@axe-core/playwright` / `@axe-core/cli` are not installed offline and require the live Preview URL.

---

## 8. Mobile Device Findings

- **Emulated Chromium Viewports (`320×568`, `375×812`, `390×844`, `768×1024` + Playwright `Pixel 7`):** **PASS** (`0 px` overflow across all tested routes; `31 / 31` executable mobile Playwright specs passed).
- **Physical Android Chrome & iOS Safari Smoke Tests:** **BLOCKED / NOT TESTED** — Offline workstation session has no physical Android/iOS browser access nor Preview URL to load over mobile hardware.

---

## 9. CSP Findings

- **Configured Policy (`next.config.mjs` @ `1d0dd15`):** `Content-Security-Policy-Report-Only` (verified present locally; `'unsafe-inline'` retained for Next.js SSG inline scripts/styles, `worker-src 'self' blob:`, `'unsafe-eval'` disallowed).
- **Local Observations:**
  - Strict-inline probe (`script-src 'self'; style-src 'self'`) yielded `82` expected inline reports (`49` `script-src-elem: inline`, `33` `style-src-attr: inline`), confirming `'unsafe-inline'` cannot be removed on this static SSG app without SSR nonce middleware.
  - Report-Only navigation across `/` and `/playground` observed one harmless `script-src: eval` notice from Zod v4 (`node_modules/zod/v4/core/util.js` `Function("")` probe caught inside `try/catch` with clean fallback).
- **Preview Edge CSP Telemetry Review (with `/_vercel/insights/script.js` & `vitals.vercel-insights.com` active):** **BLOCKED / NOT TESTED** — Localhost intentionally skips loading `@vercel/analytics` in dev/test; live `/_vercel/insights/*` script + connect execution against CSP Report-Only must be verified on the Vercel Preview URL.

---

## 10. Manual Steps to Create & Verify the Preview Deployment (Owner Action Required)

Since Git push requires explicit owner approval and Vercel CLI authentication expired:

1. **Approve & Push Remediation Branch (Do Not Push `main`):**
   - Review pending doc changes (`AUDIT_REPORTS/MASTER_ISSUE_REGISTER.md`, `AUDIT_REPORTS/FINAL_PRE_DEPLOYMENT_REVIEW.md`, `AUDIT_REPORTS/PREVIEW_DEPLOYMENT_QA_REPORT.md`).
   - Once approved:
     ```bash
     git add AUDIT_REPORTS/
     git commit -m "docs(audit): reconcile master issue register and preview QA readiness reports"
     git push -u origin remediation/audit-fixes-and-qa
     ```
2. **Authenticate Vercel / Check Project Git Linkage (Without Touching Production):**
   - In Vercel Dashboard → **Settings → Git**, confirm `shivamsinghsp/Manifesto` is connected and inspect why auto-deploys stopped after `f323e5e` (`2026-11-20`). Keep **Production Branch = `main`**.
   - Or via CLI (deploying Preview ONLY, never `--prod`):
     ```bash
     vercel login
     vercel link
     vercel env ls preview
     vercel deploy
     ```
3. **Confirm Preview Environment Variables (Do Not Alter Production):**
   - Ensure `Preview` scope has: `NEXT_PUBLIC_SITE_URL` (or omit to use fallback), `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` (if team-owned), `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`.
4. **Execute Pending External QA Against `<PREVIEW_URL>`:**
   ```bash
   curl -I "$PREVIEW_URL/api/analytics?days=30"
   npx lighthouse "$PREVIEW_URL" --preset=desktop --output=json --output-path=./AUDIT_REPORTS/lighthouse-desktop.json
   npx lighthouse "$PREVIEW_URL" --form-factor=mobile --output=json --output-path=./AUDIT_REPORTS/lighthouse-mobile.json
   npx lighthouse "$PREVIEW_URL/playground" --form-factor=mobile --output=json --output-path=./AUDIT_REPORTS/lighthouse-playground.json
   npx @axe-core/cli "$PREVIEW_URL" "$PREVIEW_URL/work/shynr" "$PREVIEW_URL/playground" "$PREVIEW_URL/contact" --tags wcag2a,wcag2aa,wcag21aa,wcag22aa
   ```
   Then run manual honeypot-only (`/api/contact` with non-empty `website` field — no real email sent), Android Chrome + iOS Safari, and DevTools Console CSP telemetry checks.

---

## 11. Remaining Blockers & Final Recommendation

- **Remaining Blockers:**
  1. Owner approval required to commit the 3 doc updates and push `remediation/audit-fixes-and-qa` to GitHub.
  2. Vercel authentication / Dashboard Git sync needed to generate the Preview URL and configure Preview `VERCEL_API_TOKEN` / `VERCEL_PROJECT_ID` (`BLK-01`, `BLK-02`).
  3. External Preview checks pending execution once Preview URL exists: Lighthouse Desktop/Mobile/Playground, `@axe-core/cli` WCAG 2.2 AA, live `/_vercel/insights` CSP telemetry, and real Android/iOS smoke checks (`BLK-04`).
  4. Real Resend contact email test skipped by safety rule (`BLK-03`).

- **Final Recommendation:** **APPROVED FOR PREVIEW BRANCH PUSH & EXTERNAL VERIFICATION ONLY — HOLD PRODUCTION MERGE/DEPLOY.**  
  Local verification on `1d0dd15` passed across `lint`, `tsc`, Vitest (`40 / 40`), `next build` (`28 / 28`), Playwright (`63 / 63` executable), Dark/Light contrast, WebGL recovery, and 7-width responsiveness. Do **not** merge into `main` or promote to production until the Preview deployment URL is generated, Vercel Git sync + Preview env vars are confirmed, and the external Lighthouse / `axe-core` / CSP / real-mobile QA checks complete with zero blocking regressions.
