# Phase 8 — Performance Audit (Baseline)

**Test Date:** 2026-12-25  
**Environment:** Windows local production server (`next start -p 3105`), Headless Chromium `147.0.7727.15` (unthrottled local loopback; lab measurements via `PerformanceObserver` + Resource Timing API across 3 cold contexts per profile/route).  
**Note on Lighthouse CLI:** Standalone `lighthouse` package was not installed in the offline sandbox; measurements below are genuine Chromium `PerformanceObserver` lab runs alongside `next build` bundle statistics (and Lighthouse CLI is marked `NOT TESTED / BLOCKED` without modifying dependencies or network install).

---

## 1. Median Web Vitals & Load Telemetry (3 Runs Each)

| Profile | Route | Median TTFB (ms) | Median FCP (ms) | Median LCP (ms) | Target LCP (`<=2500ms`) | Median CLS | Target CLS (`<=0.1`) | Median Load (ms) | Scripts Loaded | Transfer (KB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop `1440×900` | `/` | `11` | `376` | `376` | **Within target** | `0.0016` | **Within target** | `675` | `14` | `367` |
| Desktop `1440×900` | `/work/shynr` | `12` | `264` | `264` | **Within target** | `0.0067` | **Within target** | `543` | `19` | `442` |
| Desktop `1440×900` | `/playground` | `9` | `268` | `268` | **Within target** | `0.0011` | **Within target** | `472` | `20` | `391` |
| Mobile `390×844` | `/` | `11` | `368` | `368` | **Within target** | `0` | **Within target** | `664` | `18` | `406` |
| Mobile `390×844` | `/work/shynr` | `11` | `240` | `240` | **Within target** | `0` | **Within target** | `421` | `19` | `401` |
| Mobile `390×844` | `/playground` | `9` | `256` | `256` | **Within target** | `0` | **Within target** | `453` | `20` | `391` |

*Important Disclosure:* Local loopback TTFB (`9–12ms`) and unthrottled Chromium do not reflect mobile 4G CPU/network latency; real-world mobile LCP will be higher due to network RTT and hydration of the `193 kB` First Load JS on `/`.

---

## 2. Production Bundle Size Analysis (`next build` Output)

| Route | Route Size | First Load JS | Assessment |
| --- | --- | --- | --- |
| Shared across all routes | — | `103 kB` | Lean (`46.6 kB` + `54.2 kB` chunks) |
| `/` (Home) | `26.9 kB` | `193 kB` | `+90 kB` over shared baseline due to eager import of `HeroSteps` (`gsap`/`ScrollTrigger`), `WorkAssistant`, `HeroCanvas`, `SkillsSection` wrappers |
| `/work` | `2.3 kB` | `123 kB` | Good |
| `/work/[slug]` | `3.03 kB` | `174 kB` | Includes SVG diagrams + `ArchitectureDiagram` + case-study chrome |
| `/playground` | `14.3 kB` | `130 kB` | Excellent (`GeoScene` lazy-loaded via `next/dynamic`) |
| `/contact` | `29.3 kB` | `142 kB` | Includes `zod` client validation |
| `/about`, `/experience`, `/resume` | `488 B`–`1.36 kB` | `105–109 kB` | Very fast static pages |

---

## 3. Asset & Optimization Findings

1. **Oversized Raw PNG Screenshots in `public/images/projects/` (`PERF-01`, P2):**
   - `public/` totals `13.80 MB` across `49` files. `9` PNG screenshots exceed `500 KB` (`03-aaoseekhe-homepage.png` `1670 KB`, `01-pop-ups-1.png` `1501 KB`, `01-homepage.png` `1402 KB`, `02-pop-ups-2.png` `1174 KB`, `08-careers.png` `960 KB`, etc.).
   - Next.js Image Optimization serves AVIF/WebP resized derivatives dynamically at runtime (`next.config.mjs` sets `formats: ["image/avif", "image/webp"]`), mitigating wire cost for browsers, though compressing the source PNGs offline or converting lossless captures saves repository/CDN origin weight without quality loss (not altering screenshots lightly per Rule 12).
2. **Font Loading:** Self-hosted `@fontsource/instrument-serif` and `@fontsource-variable/geist`/`geist-mono` eliminate third-party DNS/TLS roundtrips. Variable sans/mono faces have `preload: false` so Instrument Serif display LCP gets network priority (`font-display: swap`).
3. **3D & Physics Deferral:** Three.js (`EngineScene`, `SkillsScene`, `GeoScene`), `matter-js` (`ChipPhysics`), `cmdk` (`CommandPalette`), and `WavingPortfolioLanding` (`WavingLandingModal`) are all dynamically imported (`ssr: false`) and gated behind interaction/viewport/demand.
4. **Global Client Chrome (`ClientChrome.tsx`):** `SmoothScroll` (Lenis) and `ScrollEffects` import GSAP globally (`103 kB` + route chunk); on touch devices, `SmoothScroll` correctly skips instantiating Lenis so native momentum scroll runs cleanly.
5. **Lighthouse Status:** **NOT TESTED** (`lighthouse` CLI not installed in sandbox; recommend running Chrome DevTools Lighthouse on `https://myportfolio-gilt-xi-63.vercel.app/` after deployment sync).
