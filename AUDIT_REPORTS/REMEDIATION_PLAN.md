# Remediation Plan

**Branch:** `remediation/audit-fixes-and-qa` (separate branch from `main` per Section 9 Git Safety)

---

## Batch 1 — P1 Critical Contrast & Interactive States (`ISS-01`, `ISS-02`)
- **Target:** `src/components/engineering/WorkAssistant.tsx`
- **Verification:** Browser tests across **both Dark & Light themes** checking **normal, hover, focus-visible, active, and disabled** states of the Search button, text input, suggestion chips, verified answer card, and mismatch fallback card, with before/after screenshots.

## Batch 2 — P2 Accessibility & WebGL Lifecycle (`ISS-03`, `ISS-04`, `ISS-05`, `ISS-06`)
- **Targets:**
  - `src/components/engineering/playgrounds/GeofencingLab.tsx`: Add explicit SVG focus ring (`group/pin` + `group-focus-visible/pin:opacity-100`), add `aria-valuetext` describing distance + geofence status, add `Home`/`End`? (preset/clamp) and verify `Arrow` keys call `e.preventDefault()` cleanly in Chromium.
  - WebGL context-loss & recovery across `HeroCanvas.tsx` + `EngineScene.tsx`, `SkillsSection.tsx` + `SkillsScene.tsx`, and `GeoLab.tsx` + `GeoScene.tsx`:
    - Create a small shared helper `src/components/three/useWebGLContextHandlers.ts` (or `attachWebGLContextHandlers(gl, { onLost, onRestored })`) that calls `e.preventDefault()` on `webglcontextlost` (allowing browser auto-recovery when possible), sets fallback/recovery state, hides `"DRAG TO ROTATE"` in `SkillsSection.tsx` when WebGL fails/loses context (`ISS-05`), and removes listeners cleanly on unmount!
  - Verify touch targets & cursor cleanup across `GeoScene`, `SectionNav`, `Footer`, `ContactForm`, `page.tsx`.

## Batch 3 — P2 Security (`ISS-07`, `ISS-08`)
- **Targets:** `next.config.mjs`, `src/app/api/analytics/route.ts`, `src/lib/analytics.ts`, `src/lib/request.ts`, `src/app/api/contact/route.ts`
- **CSP Remediation Strategy (Prompt Section 2):**
  1. Switch `next.config.mjs` from enforcing `Content-Security-Policy` to **`Content-Security-Policy-Report-Only`**.
  2. Test two configurations in headless Chromium on `next start`:
     - Pass A (strict `script-src 'self'` without `'unsafe-inline'`) to record exact `SecurityPolicyViolation` events on Next.js 15 static pages (`next-themes` pre-paint inline script, `MOTION_BOOT_SCRIPT`, JSON-LD, Next hydration inline bootstrap scripts).
     - Pass B (`script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://vitals.vercel-insights.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`) to confirm **0** violations across all routes, WebGL (`EngineScene`, `SkillsScene`, `GeoScene`), Matter.js, analytics, and contact API!
  3. Keep `Content-Security-Policy-Report-Only` shipped in `next.config.mjs` until a follow-up decision introduces per-request nonces vs preserving edge static SSG caching, and document the empirical Report-Only findings in `SECURITY_REMEDIATION_REPORT.md`.
- **Rate Limiting:** Verify `GET /api/analytics` returns `429` with `Retry-After` after exceeding `60` requests/min in a real test!

## Batch 4 — P3 Code Quality & Formatting Drift (`ISS-09`–`ISS-14`)
- Run Prettier cleanly on all modified source files (fix any file-lock issues so `prettier --check` passes on **100% of modified files** without mass-formatting unrelated docs/files).
- Verify all unit tests, `lint`, `type-check`, `build`, responsive viewports (`320`, `375`, `390`, `768`, `1024`, `1440`, `1920`), keyboard navigation, dark/light themes, WebGL context-loss simulation, and Playwright E2E suite (`npm run test:e2e`).

## Batch 5 — Required Reports & Branch Commit
- Write all 6 remaining `AUDIT_REPORTS/` documents (`IMPLEMENTATION_LOG.md`, `REGRESSION_TEST_REPORT.md`, `ACCESSIBILITY_VERIFICATION.md`, `SECURITY_REMEDIATION_REPORT.md`, `PERFORMANCE_VERIFICATION.md`, `FINAL_COMPLETION_REPORT.md`).
- Commit cleanly on `remediation/audit-fixes-and-qa` (do NOT push to `main` or modify production).
