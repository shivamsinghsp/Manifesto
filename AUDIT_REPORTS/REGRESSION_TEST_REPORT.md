# Regression Test Report

**Branch:** `remediation/audit-fixes-and-qa` (`main` @ `c11f415` untouched)  
**Verification Date:** 2026-12-26  
**Server Target:** Local production build (`npm run build` + `next start`)

---

## 1. Automated Command & Suite Summary

| Check | Command | Scope / Environment | Result | Details |
| --- | --- | --- | --- | --- |
| **ESLint** | `npm run lint` (`eslint . --max-warnings 0`) | Entire repo after final `src/` edits | **PASS** | `0` errors, `0` warnings |
| **TypeScript** | `npm run type-check` (`tsc --noEmit`) | Entire repo after final `src/` edits | **PASS** | `0` type errors |
| **Vitest Unit Tests** | `npm test` (`vitest run`) | `7` test files (`capabilities`, `career`, `resume`, `contact`, `dates`, `geo`, `search`) | **PASS** | `40 / 40` tests passed in `1.31s` |
| **Production Build** | `npm run build` (`next build`) | Next.js `15.5.29` (`.env.local` loaded locally, not committed) | **PASS** | `28 / 28` static/SSG paths + `2` dynamic API routes (`/api/analytics`, `/api/contact`); shared JS `103 kB` |
| **Playwright E2E Suite** | `npx playwright test --workers=1 --reporter=list,html,json` | Desktop (`1440×900`) & Mobile (`Pixel 7`) against `next start -p 3111` | **PASS** | **`63` passed, `5` skipped (viewport-gated), `0` failed** in `4.6m` (`command palette` & all `12` routes clean on desktop + mobile) |
| **Targeted Remediation Browser Suite** | `node remediation-verify.mjs` (`next start -p 3108`) | `WorkAssistant` Dark/Light states, CSP Report-Only + strict probe, `/api/analytics` rate limit, WebGL loss, 2D key nav, 7-width responsive | **PASS** (`1` timing note on restore probe; see below) | Verified `60` × `200` + `2` × `429` (`Retry-After: 60`), `maxOverflow: 0` across all 7 widths |
| **Hero WebGL Restore Probe** | `node hero-restore-probe.mjs` (`next start -p 3109`) | `#hero` SVG fallback opacity wrapper across before → `webglcontextlost` → `webglcontextrestored` | **PASS** | `opacity-0` (`0`) → `opacity-100` (`1`) → `opacity-0` (`0.196` at 1.5s mid CSS transition) |
| **Prettier Check (Modified Scope)** | Prettier JS API (`check-env.mjs`) | All `24` modified/created code files | **PASS (CRLF note)** | `0` style/formatting diffs across all `24` files (`src/app/page.tsx` differs only on Windows CRLF vs LF due to sandbox `EPERM` write lock) |
| **Prettier Check (Repo-Wide)** | `npm run format:check` (`prettier --check .`) | Entire repository (`src/`, `docs/`, `AUDIT_REPORTS/`, config) | **FAIL (Expected)** | Exits `1` listing `142` files (mostly unmodified CRLF files & Markdown docs deliberately not mass-formatted) |
| **Live Contact Email Delivery** | `POST /api/contact` with real email | Resend external provider | **BLOCKED / SKIPPED (Safety)** | Intentionally not sent during regression (validation/honeypot/413/405 covered in Vitest + Playwright) |
| **Lighthouse CLI & axe-core CLI** | Standalone `lighthouse` / `@axe-core/playwright` | Offline sandbox | **NOT TESTED** | Not installed; deferred to post-deploy production verification |

---

## 2. Playwright E2E Breakdown (`tests/site.spec.ts`)

- **Report Artifacts:**
  - HTML Report: `AUDIT_REPORTS/playwright-report/index.html`
  - JSON Results: `AUDIT_REPORTS/playwright-results.json`
- **Executed Counts (`68` total cases):**
  - **Desktop (`34` total):** `32` passed, `2` skipped (mobile-menu drawer tests explicitly marked `test.skip(!isMobile)`), `0` failed.
  - **Mobile (`34` total):** `31` passed, `3` skipped (skip link focus, reduce-motion header toggle, and `Ctrl+K` command palette explicitly gated by `!isMobile` / desktop-only), `0` failed.
- **Note on Transient Previous-Run Investigation:** An earlier run on port `3109` suffered 5 mobile hydration failures after `.next/BUILD_ID` became missing mid-lifecycle; after a fresh `npm run build` and clean server lifecycle on port `3111`, all `63 / 63` executable tests passed with `0` failures and `0` console/page errors.

---

## 3. Responsive Verification Matrix (7 Required Viewports)

Measured in headless Chromium via `remediation-verify.mjs` (`AUDIT_REPORTS/remediation-metrics.json`) across `/`, `/work`, `/work/shynr`, `/playground`, `/contact`, and `/resume`:

| Viewport | Category | Routes Checked | Max Horizontal Overflow (`scrollWidth - clientWidth`) | Console / Page Errors | Status |
| --- | --- | --- | --- | --- | --- |
| `320 × 568` | Mobile XS (Portrait) | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `375 × 812` | Mobile iPhone SE/Mini | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `390 × 844` | Mobile Standard | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `768 × 1024` | Tablet Portrait | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `1024 × 768` | Laptop Small | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `1440 × 900` | Desktop Standard | `6` | `0 px` | `0` (`[]`) | **PASS** |
| `1920 × 1080` | Wide Desktop | `6` | `0 px` | `0` (`[]`) | **PASS** |

---

## 4. Dark/Light Theme & WebGL Context-Loss Regression

- **Dark/Light Theme Verification:**
  - Inspected `WorkAssistant` (`#0E0E0D`/`#161614`/`#EDEAE3` Dark vs `#F3F1EC`/`#FBFAF7`/`#151412` Light) across mismatch bold text, disabled Search CTA, hovered Search CTA, and keyboard focusability.
  - Visual evidence saved and reviewed: `AUDIT_REPORTS/screenshots/after/light-work-assistant-states.png` and `AUDIT_REPORTS/screenshots/after/dark-work-assistant-states.png`.
- **WebGL Context-Loss & Recovery Verification:**
  - Hero `EngineScene`: `webglcontextlost` event canceled (`defaultPrevented: true`), `HeroFallback` fades in (`opacity-100`); `webglcontextrestored` switches state back (`opacity-0`).
  - `SkillsScene` / `SkillsSection`: `webglcontextlost` hides `"DRAG TO ROTATE"` (`skillsDragHintHiddenOnLoss: true`) and leaves semantic `<dl>` skill groups intact.
  - `GeoScene` / `GeoLab`: `webglcontextlost` mounts 2D `<GeofencingLab />` fallback with user notice `"3D WebGL context was interrupted — switched to the interactive 2D geofence map below."`
