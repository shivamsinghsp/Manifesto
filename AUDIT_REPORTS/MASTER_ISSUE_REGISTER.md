# Master Issue Register

**Created:** 2026-12-26  
**Branch:** `remediation/audit-fixes-and-qa` (branched from `main` @ `c11f415`)  
**Reviewed Audit Sources:** `AUDIT_REPORTS/00_PROJECT_BASELINE.md` through `14_FINAL_EXECUTIVE_AUDIT.md`, `docs/AUDIT.md`, `docs/REDESIGN_REPORT.md`, `docs/FINAL_REPORT.md`, `docs/OWNER_TODO.md`.

---

## 1. Documentation Gap & Duplicate Audit Check

### Duplicate Findings Across Multiple Phases (Consolidated Below)
1. `WorkAssistant` light-theme `text-white` unreadable text was reported twice: `UI-01` (`02_UI_UX_AUDIT.md`) and `A11Y-01` (`08_ACCESSIBILITY_AUDIT.md`) → consolidated as **ISS-01**.
2. `WorkAssistant` Search button hover contrast failure was reported twice: `UI-02` (`02_UI_UX_AUDIT.md`) and `A11Y-02` (`08_ACCESSIBILITY_AUDIT.md`) and `FUNC-09` (`05_FUNCTIONAL_QA_REPORT.md`) → consolidated as **ISS-02**.
3. Mobile touch-target sizes (`32–36px`) were reported twice: `UI-04` (`02_UI_UX_AUDIT.md`), `RESP-01` (`06_RESPONSIVE_TEST_REPORT.md`), and `A11Y-04` (`08_ACCESSIBILITY_AUDIT.md`) → consolidated as **ISS-05**.
4. Legacy cyan colors in `src/lib/og.tsx` were reported twice: `UI-03` (`02_UI_UX_AUDIT.md`) and `SEO-01` (`09_SEO_AUDIT.md`) → consolidated as **ISS-09**.
5. `GeofencingLab.tsx` keyboard scroll bug / missing focus / duplicate Haversine / emoji pills spanned `QA-01` (`04_INTERACTIVE_FEATURES_QA.md`), `RESP-02` (`06_RESPONSIVE_TEST_REPORT.md`), `A11Y-03` (`08_ACCESSIBILITY_AUDIT.md`), `UI-05` (`02_UI_UX_AUDIT.md`), and `CQ-01` (`11_CODE_QUALITY_ARCHITECTURE.md`) → split cleanly by concern into **ISS-03** (P2 accessibility/keyboard/focus) and **ISS-11** (P3 deduplication/polish).
6. Legacy cyan in `WavingLandingModal.tsx` spanned `UI-06` (`02_UI_UX_AUDIT.md`), `A11Y-06` (`08_ACCESSIBILITY_AUDIT.md`), and `CQ-04` (`11_CODE_QUALITY_ARCHITECTURE.md`) → consolidated as **ISS-13**.
7. `QaStateMachine.tsx` duplicate arrow JSX spanned `UI-07` and `CQ-03` → consolidated as **ISS-12**.

### Missing Tools / Unverified Baseline Sub-Reports (Never Assumed Passed)
- **Standalone Lighthouse CLI JSON/HTML report:** Not installed in offline sandbox (`NOT TESTED`; `07_PERFORMANCE_AUDIT.md` recorded unthrottled Chromium `PerformanceObserver` lab runs instead).
- **Automated `@axe-core/playwright` rule scan:** Not installed without adding dependencies (`NOT TESTED`; `08_ACCESSIBILITY_AUDIT.md` used custom DOM/ARIA/contrast checks).
- **Real mobile iOS Safari / Android physical device verification:** Only emulated Chromium mobile viewports tested (`NOT TESTED`).

---

## 2. Consolidated Issue Register

### A. Confirmed Defects (Verified in Source / Runtime)

| Master ID | Original Refs | Priority | Category | Verified Root Cause & File(s) | Initial Audit Status | Final Status |
| --- | --- | --- | --- | --- | --- | --- |
| **ISS-01** | `UI-01`, `A11Y-01`, `FUNC-09` | **P1** | UI / Contrast | `src/components/engineering/WorkAssistant.tsx` used hardcoded `<strong className="text-white">`, yielding ~`1.1:1` white-on-paper contrast in Light Mode. | **OPEN** (Verified failing on baseline) | **FIXED** (`font-semibold text-text`; Dark/Light verified) |
| **ISS-02** | `UI-02`, `A11Y-02`, `FUNC-09` | **P1** | UI / Contrast | `WorkAssistant.tsx` Search button used `bg-accent text-bg hover:bg-accent/10`, washing out text on hover (`1.2:1` contrast). | **OPEN** (Verified failing on baseline) | **FIXED** (`bg-cta-bg text-cta-text`; all states Dark/Light verified) |
| **ISS-03** | `A11Y-03`, `QA-01` | **P2** | Accessibility | `src/components/engineering/playgrounds/GeofencingLab.tsx` arrow-key handler lacked `e.preventDefault()`, stripped SVG pin focus outlines (`outline-none focus-visible:outline-none`), and lacked explicit visible SVG focus ring & `aria-valuetext`. | **OPEN** | **FIXED** (`e.preventDefault()`, `group/pin` focus ring, `aria-valuetext` verified) |
| **ISS-04** | `3D-04`, `3D-05` | **P2** | WebGL / Reliability | 1) `GeoScene.tsx` did not reset `gl.domElement.style.cursor` on unmount. 2) `EngineScene.tsx`, `SkillsScene.tsx`, and `GeoScene.tsx` lacked `webglcontextlost` / `webglcontextrestored` listeners. | **OPEN** | **FIXED** (`WebGLContextMonitor.tsx` + fallbacks/recovery + cursor reset verified) |
| **ISS-05** | `docs/REDESIGN_REPORT §6` | **P2** | UI / Fallback | `src/components/sections/SkillsSection.tsx` rendered `"DRAG TO ROTATE"` whenever `mount === "ready"`, even if `CanvasErrorBoundary` / WebGL context loss hid the canvas. | **OPEN** | **FIXED** (`sceneUnavailable` guard verified on context loss) |
| **ISS-06** | `UI-04`, `RESP-01`, `A11Y-04` | **P2** | Accessibility / Touch | Standalone mobile controls (`SayHiChip`, `WorkAssistant` buttons, `SectionNav` mobile chips, `Footer` links, `ContactForm` Copy) measured `32–36px` tall. | **OPEN** | **FIXED** (`min-h-[40px]` across all 5 components; 7-width `0px` overflow) |
| **ISS-07** | `SEC-01` | **P2** | Security | `next.config.mjs` lacked CSP; initial audit draft used enforcing CSP with `'unsafe-inline'`, whereas prompt requires verified `Content-Security-Policy-Report-Only` rollout first. | **OPEN** (Missing CSP) | **PARTIAL** (`Content-Security-Policy-Report-Only` active & verified; strict `'self'` awaits SSR nonce architectural decision) |
| **ISS-08** | `SEC-02`, `CQ-05` | **P2** | Security / API | `GET /api/analytics` lacked per-IP rate limiting, `clientIp` was duplicated across routes, and `analytics.ts` stale cache ignored `?days=`. | **OPEN** | **FIXED** (`src/lib/request.ts`, `60` req/min rate limit `429` verified, `Map<number, AnalyticsData>`) |
| **ISS-09** | `SEO-01`, `UI-03` | **P2** | Brand / SEO | `src/lib/og.tsx` used legacy cyan glow/connectors (`rgba(0,184,212,...)`) instead of `#FF5E1F`. | **OPEN** | **FIXED** (`#FF5E1F` vermilion RGBA tokens; build & E2E clean) |
| **ISS-10** | `CQ-02` | **P3** | Code Quality | `src/components/engineering/labs/AtsBoard.tsx` read `cards` from stale closure inside `move()`. | **OPEN** | **FIXED** (functional `setCards` updater verified) |
| **ISS-11** | `CQ-01`, `UI-05`, `RESP-02` | **P3** | Code Quality / UI | `GeofencingLab.tsx` duplicated `haversine.ts` & projection logic, used emojis (`🏢`, `🟢`, `🟡`, `🔴`), and `min-h-[420px]` on `320px`. | **OPEN** | **FIXED** (reuses `@/lib/geo`, semantic dots, `min-h-[340px] sm:min-h-[420px]`) |
| **ISS-12** | `CQ-03`, `UI-07` | **P3** | Code Quality | `QaStateMachine.tsx` had duplicate JSX conditional `{i < 2 && ...}{i === 2 && ...}`. | **OPEN** | **FIXED** (`{i < 3 && ...}` verified) |
| **ISS-13** | `CQ-04`, `UI-06`, `A11Y-06` | **P3** | UI / A11y | `WavingLandingModal.tsx` used legacy `cyan-400` classes and lacked `aria-hidden="true"` on `Palette`/`X` icons. | **OPEN** | **FIXED** (accent/focus tokens + `aria-hidden="true"`) |
| **ISS-14** | `CQ-06` | **P3** | Formatting | `npm run format:check` failed on missing EOF newline in `src/lib/analytics.ts`, Windows CRLF line endings in `src/app/page.tsx`, plus untouched repo files; `tests/site.spec.ts` needed hydration wait on `Control+k`. | **OPEN** | **PARTIAL** (EOF newline + `tests/site.spec.ts` fixed; `23/24` modified code files clean except Windows CRLF on `src/app/page.tsx`; repo-wide `format:check` intentionally left unformatted across `142` untouched/CRLF/doc files) |

### B. Potential Defects / Observations (Verified Not Breaking)

| Master ID | Original Ref | Subject | Source Verification Outcome | Initial Status | Final Status |
| --- | --- | --- | --- | --- | --- |
| **POT-01** | `01_ROUTE_AUDIT`, `09_SEO_AUDIT` | `landmarks: { banner: 2 }` reported by naive `header` query on `/work/[slug]` and `/playground` | Checked: secondary `<header>` is inside `<article>`, which WAI-ARIA maps to generic section header rather than `banner` landmark. Valid HTML. | Needs verification | **VERIFIED NOT A BUG** |
| **POT-02** | `A11Y-05` | `SectionNav` renders two `<nav aria-label="Case study sections">` nodes | Checked: `2xl:hidden` / `hidden 2xl:block` ensures only one is visible/exposed in the accessibility tree at any viewport. | Needs verification | **VERIFIED NOT A BUG** |
| **POT-03** | `3D-01`, `3D-02`, `3D-03` | `EngineScene` DOM labels & `SkillsScene` texture regeneration on theme switch | Verified: labels clean up; textures dispose cleanly on dependency change. No leak found. | Needs verification | **VERIFIED NOT A BUG** |

### C. Recommendations (Deferred / Optional)

| Master ID | Original Ref | Priority | Recommendation | Initial Status | Final Status |
| --- | --- | --- | --- | --- | --- |
| **REC-01** | `PERF-01` | **P2** | Compress the `9` PNG screenshots >`500 KB` in `public/images/projects/` losslessly (currently mitigated at runtime by Next.js AVIF/WebP image optimization). | Recommended | **DEFERRED (OPEN)** |
| **REC-02** | `SEC-04` | **P3** | Upgrade ESLint/toolchain in a dedicated maintenance PR to resolve `10` transitive dev advisories (`0` direct runtime prod advisories). | Recommended | **DEFERRED (OPEN)** |
| **REC-03** | `SEO-02` | **P3** | Optional `ProfilePage` / `CreativeWork` JSON-LD on `/about` and `/work/[slug]` if desired. | Recommended | **DEFERRED (OPEN)** |
| **REC-04** | `docs/REDESIGN_REPORT §6` | **P3** | Regenerate `public/resume.pdf` with `npm run resume:pdf` so PDF headings use Geist Mono (matching `/resume`). | Recommended | **DEFERRED (OPEN)** |

### D. Blocked Items (Require External Credentials / Dashboard / Approval)

| Master ID | Subject | Blocker Reason | Initial Status | Final Status |
| --- | --- | --- | --- | --- |
| **BLK-01** | Live Vercel deployment mismatch (`https://myportfolio-gilt-xi-63.vercel.app/` serves `f323e5e` from `2026-11-20`; `/api/analytics` returns `404` live) | Production deployment & Vercel Git sync/env setup require explicit owner authorization and Vercel Dashboard access (Rule 9). | **BLOCKED** | **BLOCKED** (Requires Vercel project sync/deploy approval) |
| **BLK-02** | Live Vercel Web Analytics data (`VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`) & Production Resend secrets | External credentials not to be stored in repo or modified in production without owner authorization. | **BLOCKED** | **BLOCKED** (Requires Vercel Dashboard secret verification) |
| **BLK-03** | Live Resend email sending E2E verification during regression | Rule 11 forbids sending real emails during audit testing (`POST /api/contact` already tested with validation + mocked `200` + pre-audit setup). | **BLOCKED** | **BLOCKED** (Skipped per safety rule; validation/honeypot/rate-limit tested) |
| **BLK-04** | Real iOS Safari / Android device hardware testing, standalone `lighthouse` CLI, and `@axe-core` audit | Offline sandbox lacks physical phones and standalone `lighthouse` / `@axe-core/playwright` packages. | **BLOCKED** | **BLOCKED** (Pending external/preview run) |
