# Performance Verification Report

**Branch:** `remediation/audit-fixes-and-qa`  
**Date:** 2026-12-26  
**Measurement Method:** Next.js `15.5.29` production build bundle telemetry (`next build`) + baseline/post-fix Chromium runtime verification (`07_PERFORMANCE_AUDIT.md`, `remediation-verify.mjs`)  
**Tool Limitation Disclosure:** Standalone `lighthouse` CLI is not installed in the offline environment (`NOT TESTED`); production-network mobile 4G throttling and TTFB should be measured in Chrome DevTools / Vercel Speed Insights after deployment.

---

## 1. Production Build Bundle Delta (Baseline vs Post-Remediation)

| Route | Baseline Size / First Load JS | Post-Remediation Size / First Load JS | Delta Notes |
| --- | --- | --- | --- |
| **Shared across all routes** | `103 kB` | **`103 kB`** (`46.6 kB` + `54.2 kB` + `2.32 kB`) | `0 kB` regression |
| **`/` (Home)** | `26.9 kB` / `193 kB` | **`27 kB` / `193 kB`** | Essential WebGL recovery hooks added (`~0.1 kB` route delta; Total First Load unchanged at `193 kB`) |
| **`/work`** | `2.3 kB` / `123 kB` | **`2.3 kB` / `123 kB`** | `0 kB` delta |
| **`/work/[slug]`** | `3.03 kB` / `174 kB` | **`3.03 kB` / `174 kB`** | `0 kB` delta |
| **`/playground`** | `14.3 kB` / `130 kB` | **`14.5 kB` / `130 kB`** | Removed duplicate Haversine/projection helper in `GeofencingLab.tsx`, reusing `@/lib/geo`; total First Load unchanged at `130 kB` |
| **`/contact`** | `29.3 kB` / `142 kB` | **`29.3 kB` / `142 kB`** | `0 kB` delta |
| **`/about`, `/experience`, `/resume`** | `488 B`–`1.36 kB` / `105–109 kB` | **`488 B`–`1.36 kB` / `105–109 kB`** | `0 kB` delta |

---

## 2. Architecture, Dynamic Imports & Three.js Lifecycle Review

1. **Non-Blocking Lazy Loading & Dynamic Imports:**
   - `EngineScene`, `SkillsScene`, `GeoScene`, `ChipPhysics`, `CommandPalette`, and `WavingLandingModal` remain loaded via `next/dynamic(..., { ssr: false })` gated by `useLazyMount` (viewport + interaction / fallback delay) and hardware tier (`supportsWebGL()`, `getPerfTier()`).
   - New `<WebGLContextMonitor />` (`38` lines) renders `null`, uses a single `useThree((s) => s.gl)` selector, and removes both `webglcontextlost` and `webglcontextrestored` listeners cleanly on unmount (`0` retained canvas closures).
   - `GeoScene.tsx` cleans up `gl.domElement.style.cursor = ""` on unmount.
2. **Code Deduplication Impact (`ISS-11`, `ISS-08`):**
   - `GeofencingLab.tsx` dropped local duplicate Earth-radius/trigonometric projections in favor of `classifyGeofence`, `fromLocalMeters`, and `haversineMeters` from `src/lib/geo.ts`.
   - `src/lib/request.ts` centralizes `clientIp` parsing across API routes.
3. **Asset & Image Optimization (`REC-01` Deferred):**
   - `next.config.mjs` enables `formats: ["image/avif", "image/webp"]` on `<Image />`.
   - `9` raw source PNG screenshots in `public/images/projects/` remain `>500 KB` (`up to 1.67 MB`); intentionally left untouched per Rule 12 (`"do not overwrite existing production assets without backups"`), while browser delivery is mitigated by Next.js responsive `srcset` + AVIF/WebP transcoding.
4. **Core Web Vitals & SEO Check:**
   - Baseline unthrottled Chromium `PerformanceObserver` lab runs (`07_PERFORMANCE_AUDIT.md`) recorded `LCP 240–376 ms` and `CLS 0–0.0067` (zero new blocking scripts/fonts/layout shifts introduced during remediation; `remediation` maintained `0 px` horizontal overflow across `320px–1920px`).
   - SEO metadata, `robots.txt`, `sitemap.xml` (`12` URLs), JSON-LD (`WebSite` + `Person`), and OG images (`1200×630` PNG, now aligned to `#FF5E1F` vermilion via `ISS-09`) remain intact and verified by `next build` + Playwright (`tests/site.spec.ts:196`).
