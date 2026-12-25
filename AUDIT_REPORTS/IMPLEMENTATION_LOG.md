# Implementation Log

**Branch:** `remediation/audit-fixes-and-qa` (branched from `main` @ `c11f415`; production `main` untouched)  
**Date:** 2026-12-26  
**Scope:** Systematic remediation of confirmed P1, P2, and P3 issues from `MASTER_ISSUE_REGISTER.md` across UI contrast, keyboard accessibility, WebGL context-loss recovery, Content-Security-Policy Report-Only telemetry, API rate limiting, code deduplication, and formatting hygiene.

---

## Batch Summary

| Batch | Focus | Issues Addressed | Primary Files Touched |
| --- | --- | --- | --- |
| **Batch 1** | P1 Light & Dark Contrast + Interactive States | `ISS-01`, `ISS-02` | `src/components/engineering/WorkAssistant.tsx` |
| **Batch 2** | P2 A11y, Keyboard Navigation, Touch Targets & WebGL Context Recovery | `ISS-03`, `ISS-04`, `ISS-05`, `ISS-06` | `src/components/three/WebGLContextMonitor.tsx`, `CanvasErrorBoundary.tsx`, `EngineScene.tsx`, `SkillsScene.tsx`, `GeoScene.tsx`, `HeroCanvas.tsx`, `SkillsSection.tsx`, `GeoLab.tsx`, `GeofencingLab.tsx`, `SectionNav.tsx`, `Footer.tsx`, `ContactForm.tsx`, `src/app/page.tsx` |
| **Batch 3** | P2 Security Hardening (`CSP-Report-Only`, API Rate Limits, Live Sync Probe) | `ISS-07`, `ISS-08`, `BLK-01` | `next.config.mjs`, `src/lib/request.ts`, `src/app/api/analytics/route.ts`, `src/app/api/contact/route.ts`, `src/lib/analytics.ts` |
| **Batch 4** | P3 Visual Tokens, Code Quality, E2E Hydration Stability & Prettier | `ISS-09`, `ISS-10`, `ISS-11`, `ISS-12`, `ISS-13`, `ISS-14` | `src/lib/og.tsx`, `AtsBoard.tsx`, `QaStateMachine.tsx`, `WavingLandingModal.tsx`, `tests/site.spec.ts` |

---

## Detailed Change Log (Every Issue Mapped)

### ISS-01 — Light Mode Invisible Bold Text (`P1`)
- **Original Phase & Ref:** Phase 2 (`UI-01`), Phase 9 (`A11Y-01`), Phase 6 (`FUNC-09`)
- **Root Cause:** `WorkAssistant.tsx` rendered fallback capability keywords inside `<strong className="text-white">`, producing ~`1.1:1` white-on-paper contrast in Light Mode.
- **Files Modified:** `src/components/engineering/WorkAssistant.tsx`
- **Fix Implemented:** Replaced `text-white` with `font-semibold text-text` so contrast follows active theme tokens (`#151412` Light / `#EDEAE3` Dark).
- **Test Performed:** Computed style inspection and visual comparison in Dark + Light modes via `remediation-verify.mjs`.
- **Before / After Evidence:**
  - Before: `AUDIT_REPORTS/screenshots/baseline/light-work-assistant-mismatch.png` (`rgb(255, 255, 255)` over `#F3F1EC`)
  - After: `AUDIT_REPORTS/screenshots/after/light-work-assistant-states.png` (`rgb(21, 20, 18)` over `rgba(21, 20, 18, 0.04)`) and `AUDIT_REPORTS/screenshots/after/dark-work-assistant-states.png` (`rgb(237, 234, 227)`)
- **Final Status:** **FIXED**

### ISS-02 — Search Submit Button Contrast & State Hygiene (`P1`)
- **Original Phase & Ref:** Phase 2 (`UI-02`), Phase 9 (`A11Y-02`), Phase 6 (`FUNC-09`)
- **Root Cause:** `WorkAssistant.tsx` Search submit button used `bg-accent text-bg hover:bg-accent/10`, washing out text on hover (`~1.2:1`), and used non-standard `text-mono` alongside `text-accent-hover` on the section label.
- **Files Modified:** `src/components/engineering/WorkAssistant.tsx`
- **Fix Implemented:** Updated button to `min-h-[40px]` with `bg-cta-bg text-cta-text hover:bg-cta-hover focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-55`; corrected `text-accent-hover` → `text-accent-text` and `text-mono` → `font-mono`; added explicit `type="button"` and `min-h-[40px]` to suggestion/reset/link actions.
- **Test Performed:** Browser state verification across normal, hover, focus-visible, active, and disabled states in Light and Dark themes (`remediation-verify.mjs`).
- **Before / After Evidence:**
  - Light Hover: `bg: rgb(21, 20, 18)`, `color: rgb(255, 255, 255)`
  - Light Disabled: `disabled: true`, `opacity: 0.55`, `bg: rgb(21, 20, 18)`, `color: rgb(255, 255, 255)`
  - Dark Hover: `bg: rgb(237, 234, 227)`, `color: rgb(14, 14, 13)`
  - Screenshots: `light-work-assistant-states.png`, `dark-work-assistant-states.png`
- **Final Status:** **FIXED**

### ISS-03 — Geofencing 2D Keyboard Scroll & Focus Ring (`P2`)
- **Original Phase & Ref:** Phase 5 (`QA-01`), Phase 9 (`A11Y-03`)
- **Root Cause:** `GeofencingLab.tsx` `<g role="slider">` moved the SVG marker on arrow keys without `e.preventDefault()`, scrolling the page on `ArrowUp`/`ArrowDown`, and stripped focus indicators (`outline-none focus-visible:outline-none`) without providing an SVG focus ring or `aria-valuetext`.
- **Files Modified:** `src/components/engineering/playgrounds/GeofencingLab.tsx`
- **Fix Implemented:** Added `e.preventDefault()` on `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`; added `group/pin` + visible `<circle className="opacity-0 transition-opacity group-focus-visible/pin:opacity-100" />` focus ring; added descriptive `aria-valuetext` (`"${Math.round(res.distanceM)} metres, ${STATUS_TEXT[res.status].label}"`).
- **Test Performed:** Keyboard interaction check in headless Chromium (`remediation-verify.mjs`) + Playwright geofencing test (`tests/site.spec.ts:182`).
- **Before / After Evidence:** `remediation-metrics.json` → `scrollUnchangedOnArrowKey: true`, `valBefore: "144"`, `valAfter: "172"`, `valueTextBefore: "144 metres, outside geofence"`.
- **Final Status:** **FIXED**

### ISS-04 — WebGL Context-Loss Recovery & Cursor Cleanup (`P2`)
- **Original Phase & Ref:** Phase 4 (`3D-04`, `3D-05`)
- **Root Cause:** `GeoScene.tsx` did not reset `gl.domElement.style.cursor` on unmount, and none of the three R3F canvases (`EngineScene`, `SkillsScene`, `GeoScene`) attached `webglcontextlost` / `webglcontextrestored` listeners or coordinated container fallbacks.
- **Files Modified / Created:** `src/components/three/WebGLContextMonitor.tsx` (new), `src/components/three/CanvasErrorBoundary.tsx`, `src/components/three/EngineScene.tsx`, `src/components/three/SkillsScene.tsx`, `src/components/three/GeoScene.tsx`, `src/components/sections/HeroCanvas.tsx`, `src/components/sections/SkillsSection.tsx`, `src/components/engineering/playgrounds/GeoLab.tsx`
- **Fix Implemented:** Created reusable `<WebGLContextMonitor />` calling `e.preventDefault()` on `webglcontextlost` and invoking `onLost` / `onRestored`, with clean listener teardown on unmount. Wired recovery/fallback state into `HeroCanvas` (`HeroFallback` fades in on loss, fades back out on restore), `SkillsSection` (`setSceneUnavailable(true)` hides 3D/prompt and exposes `<dl>`), and `GeoLab` (swaps cleanly to interactive 2D `GeofencingLab` with recovery notice). Added `gl.domElement.style.cursor = ""` cleanup in `GeoScene.tsx`.
- **Test Performed:** Dispatched cancelable `webglcontextlost` & `webglcontextrestored` events in Chromium (`remediation-verify.mjs` + `hero-restore-probe.mjs`) and verified `defaultPrevented === true` plus UI swaps.
- **Before / After Evidence:** Hero `defaultPrevented: true`, `HeroFallback` `opacity-0 → opacity-100` on loss and back to `opacity-0` (`0.196` mid-fade at 1.5s) on restore; `GeoLab` renders `3D WebGL context was interrupted` notice + 2D `GeofencingLab`.
- **Final Status:** **FIXED**

### ISS-05 — Orphaned "DRAG TO ROTATE" Hint When 3D Fails (`P2`)
- **Original Phase & Ref:** `docs/REDESIGN_REPORT.md §6` (verified during audit doc review)
- **Root Cause:** `SkillsSection.tsx` rendered `<p>DRAG TO ROTATE</p>` whenever `mount === "ready"`, even if `CanvasErrorBoundary` or `webglcontextlost` swapped the canvas out.
- **Files Modified:** `src/components/sections/SkillsSection.tsx`, `src/components/three/CanvasErrorBoundary.tsx`
- **Fix Implemented:** Added `onError?: () => void` to `CanvasErrorBoundary` and gated `"DRAG TO ROTATE"` and canvas container on `!sceneUnavailable`.
- **Test Performed:** Simulated `webglcontextlost` on `#stack canvas` in Chromium (`remediation-verify.mjs`).
- **Before / After Evidence:** `skillsDragHintHiddenOnLoss: true`.
- **Final Status:** **FIXED**

### ISS-06 — Mobile Standalone Touch Targets Below `40px` (`P2`)
- **Original Phase & Ref:** Phase 2 (`UI-04`), Phase 7 (`RESP-01`), Phase 9 (`A11Y-04`)
- **Root Cause:** Standalone buttons/chips in `SayHiChip` (`src/app/page.tsx`), `WorkAssistant.tsx`, `SectionNav.tsx`, `Footer.tsx`, and `ContactForm.tsx` measured `32–36px` tall.
- **Files Modified:** `src/app/page.tsx`, `src/components/engineering/WorkAssistant.tsx`, `src/components/case-study/SectionNav.tsx`, `src/components/layout/Footer.tsx`, `src/app/contact/ContactForm.tsx`
- **Fix Implemented:** Raised standalone touch targets to `min-h-[40px]`.
- **Test Performed:** 7-width responsive matrix (`320`–`1920`) and Playwright desktop + mobile suites.
- **Final Status:** **FIXED**

### ISS-07 — Missing CSP & Safe Report-Only Rollout (`P2`)
- **Original Phase & Ref:** Phase 11 (`SEC-01`)
- **Root Cause:** `next.config.mjs` lacked CSP; initial audit draft added an enforcing policy with `'unsafe-inline'`, whereas prompt remediation specifies Report-Only rollout and empirical verification first.
- **Files Modified:** `next.config.mjs`
- **Fix Implemented:** Switched header key to `Content-Security-Policy-Report-Only` with `worker-src 'self' blob:` alongside self-hosted script/style/font/img/connect rules.
- **Test Performed:** Audited headers, strict `script-src 'self'` Report-Only probe (`82` violations: `49` inline scripts from Next.js SSG/`next-themes`/`MOTION_BOOT_SCRIPT`/`JsonLd`, `33` inline styles), and Report-Only navigation across 6 routes (identifying 1 harmless Zod v4 `Function("")` probe in `try/catch`).
- **Final Status:** **PARTIAL** (Report-Only deployed & verified cleanly; strict enforcement without `'unsafe-inline'` awaits architectural decision on dynamic nonce middleware vs static edge caching).

### ISS-08 — Analytics Route Rate Limiting, Shared IP Helper & Multi-Day Cache Key (`P2`)
- **Original Phase & Ref:** Phase 11 (`SEC-02`), Phase 12 (`CQ-05`)
- **Root Cause:** `GET /api/analytics` had no per-IP rate limit, `clientIp()` was duplicated, and `inMemoryStaleCache` ignored `?days=`.
- **Files Modified / Created:** `src/lib/request.ts` (new), `src/app/api/analytics/route.ts`, `src/app/api/contact/route.ts`, `src/lib/analytics.ts`
- **Fix Implemented:** Extracted `clientIp(request)` into `src/lib/request.ts`; added `rateLimit(\`analytics:\${clientIp(request)}\`, 60, 60_000)` with `Retry-After` on `429`; converted `inMemoryStaleCache` to `Map<number, AnalyticsData>`.
- **Test Performed:** Sent `62` bursts with `X-Forwarded-For: 198.51.100.77` against running server (`60` × `200`, `2` × `429`, `retry-after: "60"`) + unit tests.
- **Final Status:** **FIXED**

### ISS-09 — Legacy Cyan Accents in Open Graph Generator (`P2`)
- **Original Phase & Ref:** Phase 2 (`UI-03`), Phase 10 (`SEO-01`)
- **Root Cause:** `src/lib/og.tsx` used legacy cyan glow/connector `rgba(0,184,212,...)` / `rgba(0,229,255,...)`.
- **Files Modified:** `src/lib/og.tsx`
- **Fix Implemented:** Replaced with `#FF5E1F` vermilion RGBA accents.
- **Test Performed:** Production `next build` + Playwright E2E checks on OG image routes.
- **Final Status:** **FIXED**

### ISS-10 — Stale Closure in `AtsBoard.move` (`P3`)
- **Original Phase & Ref:** Phase 12 (`CQ-02`)
- **Root Cause:** `move()` read `cards` from outer render closure before invoking `setCards`.
- **Files Modified:** `src/components/engineering/labs/AtsBoard.tsx`
- **Fix Implemented:** Moved lookup and announcement logic inside functional `setCards((prev) => ...)` updater with `moved` guard.
- **Test Performed:** Playground interactive checks + TypeScript/ESLint/Playwright suite.
- **Final Status:** **FIXED**

### ISS-11 — Duplicate Haversine/Geodesic Logic & Emoji Status Pills (`P3`)
- **Original Phase & Ref:** Phase 2 (`UI-05`), Phase 7 (`RESP-02`), Phase 12 (`CQ-01`)
- **Root Cause:** `GeofencingLab.tsx` duplicated `src/lib/geo.ts` distance & projection math, used OS-dependent emojis (`🏢`, `🟢`, `🟡`, `🔴`), and pushed tall height on `320px` viewports.
- **Files Modified:** `src/components/engineering/playgrounds/GeofencingLab.tsx`
- **Fix Implemented:** Reused `classifyGeofence`, `fromLocalMeters`, and `haversineMeters` from `@/lib/geo`; replaced emojis with geometric SVG/HTML status dots; adjusted container to `min-h-[340px] sm:min-h-[420px]`.
- **Test Performed:** `npm test` (`geo.test.ts` + `40 / 40`), 7-width responsive matrix (`maxOverflow: 0`), Playwright `[desktop]` & `[mobile]` geofencing tests.
- **Final Status:** **FIXED**

### ISS-12 — Duplicate JSX Condition in `QaStateMachine` (`P3`)
- **Original Phase & Ref:** Phase 2 (`UI-07`), Phase 12 (`CQ-03`)
- **Root Cause:** Adjacent redundant `{i < 2 && ...}` / `{i === 2 && ...}` arrow blocks.
- **Files Modified:** `src/components/engineering/labs/QaStateMachine.tsx`
- **Fix Implemented:** Consolidated into `{i < 3 && ...}`.
- **Test Performed:** Playground QA state machine test + TypeScript/Lint/Playwright suite.
- **Final Status:** **FIXED**

### ISS-13 — `WavingLandingModal` Cyan Tokens & Icon Accessibility (`P3`)
- **Original Phase & Ref:** Phase 2 (`UI-06`), Phase 9 (`A11Y-06`), Phase 12 (`CQ-04`)
- **Root Cause:** Legacy `cyan-400` classes and missing `aria-hidden="true"` on decorative `Palette` & `X` icons.
- **Files Modified:** `src/components/ui/WavingLandingModal.tsx`
- **Fix Implemented:** Added `aria-hidden="true"` to decorative icons and switched accent/focus tokens to `text-accent-text` and `focus:ring-accent`.
- **Test Performed:** TypeScript, ESLint, production build.
- **Final Status:** **FIXED**

### ISS-14 — Prettier Drift & E2E Command Palette Hydration Timing (`P3`)
- **Original Phase & Ref:** Phase 12 (`CQ-06`)
- **Root Cause:** Missing EOF newline in `src/lib/analytics.ts`, Windows CRLF line endings on `src/app/page.tsx`, plus pre-existing formatting drift across unmodified docs/components; additionally `tests/site.spec.ts:307` occasionally dispatched `Control+k` before `ClientChrome` hydrated `LazyCommandPalette`.
- **Files Modified:** `src/lib/analytics.ts` (added EOF newline), `tests/site.spec.ts` (added `await expect(page.locator("#mobile-menu")).toBeAttached()` hydration wait matching mobile menu tests).
- **Test Performed:** Programmatic Prettier check across all `24` modified/created code files (`onlyCRLF: true` remaining solely on `src/app/page.tsx`, `0` code style diffs elsewhere), `npx prettier --format` on `tests/site.spec.ts`, full `68`-test Playwright run (`63 passed, 5 skipped, 0 failed`), and repo-wide `npm run format:check` (exits `1` on `142` mostly unmodified CRLF/doc files left untouched per Section 3).
- **Final Status:** **PARTIAL** (all modified code style-clean; repo-wide mass-formatting intentionally skipped).
