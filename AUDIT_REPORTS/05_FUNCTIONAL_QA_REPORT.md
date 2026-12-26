# Phase 6 — Functional QA Report (Baseline)

**Test Suite Sources:**
- Playwright E2E Suite (`tests/site.spec.ts`)
- Custom Baseline Browser Runner (`baseline-audit.mjs` + `verify-details.mjs`)
- Vitest Unit Suite (`src/**/*.test.ts`: 7 files, 40 tests)

---

## Functional Test Case Matrix

| Test ID | Test Name | Route | Preconditions | Test Steps | Expected Result | Actual Result | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **FUNC-01** | Primary route render & asset integrity | `/`..`/resume` (12 routes) | Prod server running | Navigate to each route, scroll, reload | HTTP 200, 1 `<h1>`, 0 JS/console errors, all scrolled images loaded | All 12 routes returned `200`, `0` console/page errors, `0` broken images when scrolled | **PASS** | `baseline-metrics.json`, `desktop-*.png` |
| **FUNC-02** | Permanent redirects & 404 page | `/manifesto`, `/labs`, `/projects`, `/cv`, `/definitely-missing` | Server running | Request legacy paths and invalid path | 308 redirects to canonical routes; 404 page renders | All 4 returned `308`; `/definitely-missing` returned `404` | **PASS** | `baseline-metrics.json` |
| **FUNC-03** | Desktop & mobile navigation + Escape | `/`, `/work` | `viewport 390x844` | Wait for `#mobile-menu` hydration, click Open menu, press Escape, test nav link | Dialog opens, locks scroll, closes on Escape & link click | Verified in Playwright (`mobile-320x568`..`430x932`) | **PASS** | `tests/site.spec.ts` |
| **FUNC-04** | Case study section navigation & reading progress | `/work/shynr` | Desktop + mobile | Inspect sticky nav, numbered sections | Sequential `01`..`07` numbering, smooth jump | Verified (`01 Overview`..`07 Challenges`) | **PASS** | `tests/site.spec.ts` |
| **FUNC-05** | Project card view-transition navigation | `/work` → `/work/kanpur-architects-association` | Desktop + mobile | Click project card link | Navigates to `/work/kanpur-architects-association` | Verified (`6.6s` desktop, `2.4s` mobile) | **PASS** | `tests/site.spec.ts` |
| **FUNC-06** | Theme switcher & pre-paint persistence | `/` | Fresh context | Switch Light ↔ Dark, reload page | `data-theme` persists across reload | Verified | **PASS** | `tests/site.spec.ts` |
| **FUNC-07** | Reduced-motion toggle & CSS persistence | `/` | Desktop | Toggle `Reduce motion` switch, reload | `data-motion="reduce"` persists | Verified | **PASS** | `tests/site.spec.ts` |
| **FUNC-08** | Command palette (`Ctrl+K`) & portfolio search | `/` | Desktop | Press `Control+k`, fill `"geofencing"`, press `Escape` | Opens palette, returns Haversine match, closes on Escape | Verified in Playwright (`7.8s`) | **PASS** | `tests/site.spec.ts` |
| **FUNC-09** | "Ask Shivam's work" assistant | `/` (`#explore`) | Scrolled into view | Check empty disable, submit XSS payload, submit mismatch query, clear | Escapes HTML (`xssExecuted: false`), renders mismatch | Functional logic passes; **fails visual readability in Light Mode** (`text-white` & `hover:bg-accent/10` button) | **FAIL** | `light-work-assistant-mismatch.png` |
| **FUNC-10** | Playground: GeoLab, RBAC, ATS, QA State Machine, Rate Limiter | `/playground` | Desktop | Trigger presets/roles/cards/transitions/requests | All 5 demos update state and enforce rules | Verified all 5 demos; minor UX/keyboard issues in 2D fallback `GeofencingLab.tsx` | **PASS** | `baseline-metrics.json`, `verify-details.mjs` |
| **FUNC-11** | Contact form validation & mocked submission | `/contact` | Route `/api/contact` intercepted (no real email sent) | Submit empty (client errors); fill valid fields + `2.6s` delay & submit | Shows required field errors; mocked `200` shows `"Message sent"` | Verified client validation + mocked `200` success | **PASS** | `baseline-metrics.json` |
| **FUNC-12** | Contact form live Resend API integration | `/api/contact` | `.env.local` present with `RESEND_API_KEY` | Verified in pre-audit setup | Live Resend returns `200 {"success":true}`; unconfigured returns `503` fallback | Not re-run in audit to respect Rule 11 (no real emails during testing) | **PARTIAL** | Session log (`task-2163`, `task-2145`) |
| **FUNC-13** | Telemetry API & Visitor Counter | `/`, `/api/analytics` | `VERCEL_API_TOKEN` unset locally | GET `/api/analytics`, check UI | Returns `200` `{ ok: false, configured: false }` and displays honest fallback | Verified locally; **live Vercel URL still on old commit (`404`)** | **PARTIAL** | `baseline-metrics.json` |
| **FUNC-14** | Intro Poster modal (`Say hi`) | `/`, footer | Click `"Say hi"` button | Opens dialog, theme switcher, Escape closes | Dialog opens and restores focus on close | Tested via Playwright accessibility/code inspection | **PASS** | `WavingLandingModal.tsx` |
| **FUNC-15** | Footer stack sandbox (`matter-js`) | `/about` | Scroll to `#sandbox-h` | Check sr-only list + Redrop button or static fallback | Static fallback or interactive chips + Redrop visible | Verified in Playwright | **PASS** | `tests/site.spec.ts` |
| **FUNC-16** | Resume PDF download & Copy Markdown | `/resume`, `/resume.pdf` | HTTP GET `/resume.pdf` | Check status & content-type | HTTP `200` `application/pdf` | Verified | **PASS** | `baseline-metrics.json` |

**Baseline Totals:** `16` suites/cases tracked — `13 PASS`, `1 FAIL` (`FUNC-09` light-mode WorkAssistant contrast), `2 PARTIAL` (`FUNC-12` live Resend skipped in regression to avoid real email, `FUNC-13` Vercel credentials/deploy not pushed live yet).
