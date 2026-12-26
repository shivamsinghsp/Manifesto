# Phase 15 — Final Regression Test Results

**Execution Date:** 2026-12-25  
**Target:** Post-fix workspace (`next build` + `next start -p 3100`)

---

## 1. Baseline vs Final Verification Comparison

| Check | Baseline Status | Post-Fix Final Status | Details / Delta |
| --- | --- | --- | --- |
| `npm run lint` (`eslint . --max-warnings 0`) | **PASS** (`0` warnings) | **PASS** (`0` warnings) | Clean across all modified & new files |
| `npm run type-check` (`tsc --noEmit`) | **PASS** (`0` errors) | **PASS** (`0` errors) | Clean strict TypeScript pass |
| `npm test` (`vitest run`) | **PASS** (`7` files, `40 / 40`) | **PASS** (`7` files, `40 / 40`) | All unit/content tests pass in `1.31s` |
| `npm run build` (`next build`) | **PASS** (`28 / 28` static) | **PASS** (`28 / 28` static) | Shared JS `103 kB`; `/` `193 kB`; `/playground` `130 kB`; dynamic `/api/analytics`, `/api/contact` built cleanly |
| Playwright E2E (`npx playwright test --workers=1 --reporter=list,html,json`) | Prior CI fail before `VercelAnalytics`; local baseline manual suite had `UI-01`/`UI-02` failures | **PASS (`63 / 63` executed passed, `5` viewport-gated skipped, `0` failed in `2.9m`)** | All 12 desktop + 12 mobile route renders, 3D Hero mount, low-tier fallback, mobile menu, view transitions, contact validation/API, geofencing lab, RBAC/QA/RateLimiter, SEO routes, footer sandbox, theme switch, reduced motion, command palette all passed |
| CSP Compliance (`Content-Security-Policy`) | Missing (`PARTIAL`) | **PASS** (`cspHeaderPresent: true`, `0` CSP console errors) | Verified across homepage, WebGL scenes, and Playwright E2E |
| Light Mode `WorkAssistant` Contrast (`UI-01`, `UI-02`) | **FAIL** (`rgb(255,255,255)` on light card; washed hover CTA) | **PASS** (`rgb(21,20,18)` ink + `rgb(255,255,255)` on `rgb(0,0,0)` CTA) | Verified visually in `AUDIT_REPORTS/screenshots/after/light-work-assistant-mismatch.png` |
| Mobile Interactive Control Targets | `32px–36px` on secondary buttons | **PASS (`40px`+ standalone buttons)** | Verified `sayHi` `87×40`, `waSearch` `79×40`, `footerPoster` `193×40` |
| Prettier (`npm run format:check`) | **FAIL** (`139` files) | **PARTIAL** | All `14` newly formatted audit files pass; `src/lib/analytics.ts` & `src/app/page.tsx` hit Windows `EPERM` write lock during Prettier CLI run (`prettier` check flags those 2 plus untouched docs/existing files due to CRLF/style) |
| Live Resend Email Send (`POST /api/contact` with real email) | Verified during pre-audit setup (`200 {"success":true}`) | **NOT RE-RUN (Rule 11)** | Deliberately skipped during regression audit to avoid sending unsolicited real emails; contact API validation/honeypot/413/405 covered by E2E + unit tests |
| Lighthouse CLI Audit | **NOT TESTED** | **NOT TESTED (BLOCKED offline CLI)** | Standalone `lighthouse` CLI not installed; median Chromium `PerformanceObserver` lab metrics recorded (`LCP 240–376ms`, `CLS <= 0.0067` on unthrottled local server) |
| Full `@axe-core/playwright` Scan | **NOT TESTED** | **NOT TESTED (no extra dep)** | Automated DOM ARIA/landmarks/alt/heading/contrast spot-checks executed via Playwright (`0` violations) |

---

## 2. Generated Test Artifacts
- **Playwright HTML Report:** `AUDIT_REPORTS/playwright-report/index.html`
- **Playwright JSON Report:** `AUDIT_REPORTS/playwright-results.json` (`63` passed, `5` skipped, `0` failed)
- **Baseline Metrics JSON:** `AUDIT_REPORTS/baseline-metrics.json`
- **Consolidated Summary JSON:** `AUDIT_REPORTS/test-summary.json`
- **Visual Evidence Screenshots:** `AUDIT_REPORTS/screenshots/baseline/*` and `AUDIT_REPORTS/screenshots/after/light-work-assistant-mismatch.png`
