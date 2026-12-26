# UI/UX Refinement & Visual Excellence Report

**Date:** 2026-12-26  
**Repository:** `shivamsinghsp/Manifesto`  
**Branch:** `remediation/audit-fixes-and-qa` (HEAD `2419a68`; working tree intentionally **uncommitted** awaiting owner approval)  
**Scope:** Complete typography system overhaul, centralized spacing/container tokens, section-by-section visual excellence fixes across all 12 public routes, 9-viewport responsive verification (`320–1920 px`), Light/Dark consistency, and local `axe-core` WCAG 2.2 AA verification — **zero** new dependencies, **zero** API/backend/CSP changes, **zero** commits/pushes/deployments.

---

## 1. Initial Visual Audit & Issue Register

Audited all **12 public routes** (`/`, `/work`, `/work/shynr`, `/work/kanpur-architects-association`, `/work/aao-seekhe`, `/work/sharepoint-knowledge-hub`, `/work/pledge-portal-qa`, `/experience`, `/about`, `/playground`, `/contact`, `/resume`) across `visual-excellence-before/` (`33` PNGs), `baseline/` (`20` PNGs), and source components prior to edits:

| Issue | Page / Component | Severity | Proposed Fix | Status |
| --- | --- | --- | --- | --- |
| Mismatched display serif (`Instrument Serif`) appeared thin/spidery at small sizes and delayed UI font preload | Global (`layout.tsx`, `globals.css`, `Header.tsx`, headings) | High | Standardize on **Geist Variable** (`normal` + true `italic`, `preload: true`) + **Geist Mono** (`preload: false`) | **FIXED** |
| Hardcoded conflicting heading sizes (`7rem`–`7.5rem`, inline `clamp()`, `text-3xl`/`text-[2rem]`) | `globals.css`, `about`, `experience`, `page`, `ProjectCard` | Medium | Centralize fluid `clamp()` tokens (`--text-display` through `--text-mono-label`) | **FIXED** |
| Overly technical uppercase `font-mono` buttons/forms | `button.tsx`, `ContactForm.tsx`, `ChipPhysics.tsx` | Medium | Natural-case `Geist` medium buttons and calm `Geist` form inputs/labels | **FIXED** |
| `Cursor` `mix-blend-difference` inverted terracotta ring to cyan on Light Mode | `Cursor.tsx` | Medium | Remove `mix-blend-difference` so ring stays warm terracotta on Light & Dark | **FIXED** |
| `320px` hero metadata dangling middot & cramped `/resume` contact/skills columns | `page.tsx`, `resume/page.tsx` | Medium | `hidden sm:inline` separator dot; stacked contact links & responsive skills grid on `<640px` | **FIXED** |
| `.text-mono-label` declared after Tailwind utilities forced case-study tech pills and links into ALL CAPS despite `normal-case` | `src/app/work/[slug]/page.tsx` | Medium | Replace `.text-mono-label` on pills/links/captions with `font-mono text-xs` / `font-body text-sm font-medium` matching `ProjectCard` | **FIXED** |
| Footer physics sandbox rendered empty in Light & Dark after `1.4s` (24 chips spawned up to `-1,140px` offscreen; `dt <= 32ms` triggered `matter-js` warning) | `src/components/footer/ChipPhysics.tsx` | Medium | Memoize `list`, stagger column spawns (`y = 44 - row * 48`), clamp `dt <= 16.667ms`, style `Redrop` button with `font-body text-[13px] font-medium` | **FIXED** |
| `HeroSteps` `"03 ARCHITECTURE"` sat tightly against `"04 CODE"` in `max-w-lg` 5-column grid | `src/app/page.tsx`, `src/components/sections/HeroSteps.tsx` | Low | Widen container to `max-w-xl`, grid gap `gap-2 sm:gap-2.5`, `tracking-normal` | **FIXED** |
| Sub-12px (`9–11px`) micro-labels and `text-accent-hover` small text across secondary components & labs | `SectionNav`, `AtsBoard`, `RbacSandbox`, `QaStateMachine`, `GeoLab`, `GeofencingLab`, `ProfilePhoto`, `VisitorStatsCompact`, `FollowChips`, `CommandPalette`, `LazyCommandPalette`, `WavingLandingModal`, `Preloader`, `EngineScene`, `ContactForm`, `not-found.tsx`, `globals.css` (`.geo-chip`) | Medium | Promote micro-labels to `12px` (`text-xs`), standardize on `text-accent-text` / `border-accent-text`, adjust `SectionNav` scroll offset `-120` → `-136` | **FIXED** |
| `AtsBoard` arrow buttons (`min-h-[32px]`) and `GeofencingLab` preset/radius pills (`min-h-[36px]`) below comfortable mobile target | `AtsBoard.tsx`, `GeofencingLab.tsx` | Medium | Raise to `min-h-[40px]` (`min-w-[40px]` on square arrow buttons) | **FIXED** |
| Legacy cyan tokens remained in `@media print` block | `src/app/globals.css` | Low | Align `@media print` accent/selection/canvas tokens with warm terracotta palette | **FIXED** |
| `axe-core` `color-contrast` violation (`dark /playground`): muted `text-text-tertiary` on active radio level (`20`) and allowed rows `<code>` | `src/components/engineering/labs/RbacSandbox.tsx` | High | Switch active radio level to `text-accent-text` (`text-text-secondary` inactive) and allowed `<code>` to `text-text-secondary` | **FIXED** |
| `axe-core` `aria-prohibited-attr` (`dark /` during loading): `aria-label` on generic `<div>` skeleton | `src/components/analytics/VisitorCounter.tsx` | High | Add `role="status"` to the loading skeleton container | **FIXED** |
| `tests/site.spec.ts:206` desktop card navigation flaked at `5000ms` default budget | `tests/site.spec.ts` | Medium | Wait for `networkidle` + `#mobile-menu` hydration (matching sibling tests) and `{ timeout: 15_000 }` on URL/`h1` | **FIXED** |

---

## 2. Typography Decisions

- **Selected Two-Family System (zero new dependencies, zero external CDN requests, 100% CSP `font-src 'self' data:` compatible):**
  1. **`Geist` Variable (`@fontsource-variable/geist`, weights `100–900`, upright + true italic, `preload: true`):** Display (`--font-display`) and UI/Body (`--font-body`).
  2. **`Geist Mono` Variable (`@fontsource-variable/geist-mono`, weights `100–900`, `preload: false`):** Technical indices, code snippets, terminal prompts, KPI metadata, and tech tags.
- **Measured Hierarchy (Chromium `1440×900` / `390×844`):**

| Token / Utility | CSS Rule | Desktop `1440` | Mobile `390` | Weight / Tracking / Line Height |
| --- | --- | ---: | ---: | --- |
| `.text-display` | `clamp(2.5rem, 1.5rem + 4vw, 5.25rem)` | `81.6px` | `40px` | `600` / `-0.04em` / `1.02` (`balance`) |
| `.text-display-secondary` | `clamp(1.9rem, 1.25rem + 2.2vw, 3.25rem)` | `51.68px` | `30.4px` | `600` / `-0.03em` / `1.08` (`balance`) |
| `.text-headline` | `clamp(1.45rem, 1.15rem + 1.05vw, 2rem)` | ~`32px` | ~`23px` | `600` / `-0.025em` / `1.18` |
| `.text-subheading` | `clamp(1.1875rem, 1.08rem + 0.35vw, 1.4375rem)` | ~`23px` | ~`19px` | `600` / `-0.018em` / `1.3` |
| `.text-body-large` | `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)` | `18px` | `16.14px` | `400` / `normal` / `1.68` |
| `.text-body` | `1rem` | `16px` | `16px` | `400` / `normal` / `1.62` |
| `.text-body-small` | `0.9375rem` | `15px` | `15px` | `400` / `normal` / `1.58` |
| `.text-label` | `0.8125rem` | `13px` | `13px` | `500` / `0.03em` / `1.4` |
| `.text-mono-label` | `0.75rem` | `12px` | `12px` | `500` / `0.08em` / `1.4` |

- `document.fonts` verified: `geistSans` (`normal` + `italic`, `100 900`) and `geistMono` (`normal`, `100 900`) loaded; zero `Instrument Serif` loaded.

---

## 3. Spacing System

- `--container-max: 1280px` (`--gutter: clamp(1rem, 4vw, 2.5rem)`, `16px` mobile → `40px` desktop).
- `--section-y: clamp(3.75rem, 7.5vw, 6.75rem)` (`60px` mobile → `108px` desktop).
- `--grid-gap: clamp(1rem, 2.5vw, 2rem)`.
- `SectionHeading`: `mb-10 md:mb-12` with `lg:pt-2` optical alignment.
- Sticky offsets on `/experience`, `/about`, and `/work/[slug]` derive dynamically from `var(--header-h)`; `SectionNav` smooth-scroll offset raised `-120` → `-136` to clear header + mobile chip bar.

---

## 4. Layout System

- Header floating pill widened (`max-w-[1100px]` → `max-w-[1160px]`) to align cleanly with the `1280px` container.
- Responsive `4`-col (`<768px`) / `8`-col (`768–1023px`) / `12`-col (`≥1024px`) CSS grid preserved across all routes.
- Paragraph measures capped (`max-w-[46ch]` on hero & 404, `max-w-[60–64ch]` on manifesto, playground prose, and case-study intros).

---

## 5. Section-by-Section Changes

- **Header & Mobile Menu (`Header.tsx`, `MobileNav.tsx`):** Geometric `Geist` SemiBold `SHIVAM` wordmark, natural-case nav items, refined `clamp(1.75rem, 7vw, 2.5rem)` mobile drawer links.
- **Hero (`page.tsx`, `HeroSteps.tsx`, `EngineScene.tsx`):** Crisp upright/italic display contrast, widened `HeroSteps` rail (`max-w-xl`, `gap-2 sm:gap-2.5`, `tracking-normal`), mobile visual `h-[300px] sm:h-[400px]`, `hidden sm:inline` separator dot on `<640px`, `12px` 3D overlay labels.
- **Work & Project Cards (`work/page.tsx`, `ProjectCard.tsx`, `FollowChips.tsx`):** Standardized `text-headline` / `text-subheading`, `text-xs` chips, natural-case CTA footer links.
- **Case Studies (`work/[slug]/page.tsx`, `SectionNav.tsx`, `Outcomes.tsx`, `Challenges.tsx`):** Matching sentence-case rounded tech pills (`Next.js 15`, `React 19`), natural-case `Live site ↗` & private repo actions, sentence-case mono figcaptions, `tabular-nums` KPIs, `12px` `SectionNav` chips & `text-accent-text` active state.
- **Explore / WorkAssistant (`WorkAssistant.tsx`):** Preserved all P1 Light/Dark contrast fixes; upgraded input/prose to `Geist` (`15px`), `13px` suggestion pills, `12px` micro-labels.
- **Stack & Playground Labs (`SkillsSection.tsx`, `playground/page.tsx`, `LabFrame.tsx`, `GeoLab.tsx`, `GeofencingLab.tsx`, `RbacSandbox.tsx`, `AtsBoard.tsx`, `QaStateMachine.tsx`):** `12px` minimum labels/readouts/notes, `40×40` `AtsBoard` arrows and `min-h-[40px]` `GeofencingLab` buttons, fixed Dark `/playground` `RbacSandbox` contrast violation, updated `.geo-chip` in `globals.css`.
- **Experience & About (`experience/page.tsx`, `CareerLog.tsx`, `Timeline.tsx`, `about/page.tsx`, `ProfilePhoto.tsx`):** Unified `.text-display`/`.text-headline`/`.text-body-large`, tightened Philosophy gap, verified `SS` monogram blueprint frame + `12px` `FIG. 01 — ENGINEER`.
- **Telemetry, Contact, Resume, 404 & Modals (`VisitorCounter.tsx`, `VisitorStatsCompact.tsx`, `ContactForm.tsx`, `resume/page.tsx`, `not-found.tsx`, `CommandPalette.tsx`, `LazyCommandPalette.tsx`, `WavingLandingModal.tsx`, `Preloader.tsx`):** Added `role="status"` to `VisitorCounter` skeleton, `12px` compact telemetry & command palette/modal labels, `Geist` search input & contact form, responsive `/resume` metadata/skills, `text-accent-text` required asterisks & 404 eyebrow.
- **Footer (`ChipPhysics.tsx`):** Staggered column spawn so all 24 physics chips cascade visibly inside the sandbox within ~1s in Light & Dark, `dt <= 16.667ms` eliminating `matter-js` console warning, calm `font-body text-[13px] font-medium` `Redrop` button.

---

## 6. Responsive Fixes (9 Viewports × 12 Routes = `108` Checks)

Verified post-edit in `AUDIT_REPORTS/visual-excellence-after-metrics.json`:

| Viewport | Routes Tested | Max Overflow (`scrollWidth - clientWidth`) | Console / Page Errors | Status |
| --- | ---: | ---: | ---: | --- |
| `320 × 568` | `12` | `0 px` | `0` | **PASS** |
| `375 × 812` | `12` | `0 px` | `0` | **PASS** |
| `390 × 844` | `12` | `0 px` | `0` | **PASS** |
| `430 × 932` | `12` | `0 px` | `0` | **PASS** |
| `768 × 1024` | `12` | `0 px` | `0` | **PASS** |
| `1024 × 768` | `12` | `0 px` | `0` | **PASS** |
| `1280 × 800` | `12` | `0 px` | `0` | **PASS** |
| `1440 × 900` | `12` | `0 px` | `0` | **PASS** |
| `1920 × 1080` | `12` | `0 px` | `0` | **PASS** |

---

## 7. Component Consistency

- Eliminated all ad-hoc `text-[9px]` / `text-[10px]` / `text-[11px]` labels across interactive and visible surfaces (keeping only `Header` tiny `01.` numeral ornament and `44×44` `CareerLog` monogram box).
- Replaced small-text `text-accent-hover` / `border-accent-hover` usages with WCAG-verified `text-accent-text` / `border-accent-text` (`10.5:1+` dark, `6.1–7.3:1` light).
- Unified case-study tech tags with `ProjectCard` pill styling (`rounded-full border border-border bg-chip px-2.5 py-1 font-mono text-xs text-chip-text`).
- Aligned `@media print` accent tokens in `globals.css` from legacy cyan to the active terracotta palette.

---

## 8. Visual Polish Summary

- Before vs. after inspection confirms dramatic improvement across **case-study tech tags & links** (`work_shynr-light`, `mobile-390-work_shynr-light`), **footer physics chips** (`footer-light` & `footer-dark` now show all 24 chips visibly cascading/settled), **hero step rail spacing** (`home-light` & `home-dark`), **`ProfilePhoto` `SS` monogram** (`about-journey-light`), and **`AtsBoard` `40×40` arrow controls** (`playground-ats-light`).
- Light Mode cursor ring stays warm terracotta (no cyan inversion).
- Dark & Light themes feel cohesive across every route.

---

## 9. Accessibility Observations (`axe-core` WCAG 2.2 AA)

- Ran local `axe-core` (`E:\MyProjects\portfolio\node_modules\axe-core\axe.js`, tags: `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) across **8 core routes × 2 themes = 16 runs** (`/`, `/work`, `/work/shynr`, `/experience`, `/about`, `/playground`, `/contact`, `/resume`):
  - **Initial scan:** 15/16 clean; caught `color-contrast` (5 nodes) on `dark /playground` (`RbacSandbox.tsx`).
  - **Second scan:** Fixed `RbacSandbox.tsx` → 15/16 clean; caught intermittent `aria-prohibited-attr` (1 node) on `dark /` loading skeleton (`VisitorCounter.tsx`).
  - **Final scan (`AUDIT_REPORTS/axe-visual-excellence.json`):** **`16 / 16` runs passed with `0` violations** (`1` incomplete manual-review entry per route, typical for gradients/overlays).
- **Still pending external testing:** Real Android Chrome & iOS Safari manual checks and full AT (screen reader) walkthrough.

---

## 10. Performance Observations

- **First Load JS shared by all:** `103 kB` (unchanged; zero new dependencies added).
- **Home `/`:** `27.1 kB` route JS / `193 kB` First Load JS; **Work `/work`:** `2.3 kB` / `123 kB`; **Case study `/work/[slug]`:** `3.03 kB` / `174 kB`; **Playground `/playground`:** `14.4 kB` / `130 kB`; **Contact `/contact`:** `29.3 kB` / `142 kB`.
- **Font delivery improved:** Dropped two `instrument-serif` woff2 downloads; preloaded local `Geist` Variable (`normal` + `italic`) with `0` external CDN requests.
- **`matter-js` physics:** Memoized chip array and clamped `dt <= 16.667ms` (silencing console warnings and preventing large-delta explosions).
- **Pending:** `lighthouse` is not installed locally (`NOT_INSTALLED`), so Desktop/Mobile/Playground Core Web Vitals scores remain pending remote/Preview execution.

---

## 11. Exact Files Modified (`44` Tracked Files)

- **App & Global Styles (`11`):** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/not-found.tsx`, `src/app/about/page.tsx`, `src/app/contact/ContactForm.tsx`, `src/app/experience/page.tsx`, `src/app/playground/page.tsx`, `src/app/resume/page.tsx`, `src/app/work/page.tsx`, `src/app/work/[slug]/page.tsx`.
- **Components (`31`):** `src/components/analytics/VisitorCounter.tsx`, `src/components/analytics/VisitorStatsCompact.tsx`, `src/components/case-study/Challenges.tsx`, `src/components/case-study/Outcomes.tsx`, `src/components/case-study/SectionNav.tsx`, `src/components/command/CommandPalette.tsx`, `src/components/command/LazyCommandPalette.tsx`, `src/components/engineering/WorkAssistant.tsx`, `src/components/engineering/labs/AtsBoard.tsx`, `src/components/engineering/labs/LabFrame.tsx`, `src/components/engineering/labs/QaStateMachine.tsx`, `src/components/engineering/labs/RbacSandbox.tsx`, `src/components/engineering/playgrounds/GeoLab.tsx`, `src/components/engineering/playgrounds/GeofencingLab.tsx`, `src/components/footer/ChipPhysics.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/MobileNav.tsx`, `src/components/motion/Cursor.tsx`, `src/components/motion/Preloader.tsx`, `src/components/sections/HeroSteps.tsx`, `src/components/sections/SkillsSection.tsx`, `src/components/three/EngineScene.tsx`, `src/components/ui/CareerLog.tsx`, `src/components/ui/FollowChips.tsx`, `src/components/ui/Link.tsx`, `src/components/ui/ProfilePhoto.tsx`, `src/components/ui/ProjectCard.tsx`, `src/components/ui/SectionHeading.tsx`, `src/components/ui/Timeline.tsx`, `src/components/ui/WavingLandingModal.tsx`, `src/components/ui/button.tsx`.
- **Tests & Hygiene (`2`):** `tests/site.spec.ts` (stabilized line `206` hydration wait + `15_000ms` assertion timeout without weakening checks), `.gitignore` (`debug.log` added; generated `debug.log` deleted).
- **Zero changes to:** `next.config.mjs`, CSP policy, `src/app/api/*`, `src/lib/*`, `package.json`, `main`, or baseline `AUDIT_REPORTS/00`–`14`.

---

## 12. Final Test Results (Post-Final Edit, Clean Rebuild)

Note: An earlier Playwright run encountered a missing `.next/BUILD_ID` (likely overwritten by a concurrent `next dev` process). After deleting `.next` and running a clean `npm run build` (`BUILD_ID: dFN2TqiaB50PJ_tCA2Ct0`), every check below passed:

| Check | Command / Evidence | Result | Exact Counts / Notes |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | **PASS** | `0` errors, `0` warnings |
| TypeScript | `npm run type-check` | **PASS** | `0` errors |
| Vitest | `npm test` | **PASS** | `7` files, `40 / 40` tests passed (`1.93s`) |
| Production Build | `rm -rf .next && npm run build` | **PASS** | `28 / 28` static/SSG + `2` API routes (`103 kB` shared First Load JS; `BUILD_ID: dFN2TqiaB50PJ_tCA2Ct0`) |
| Playwright E2E Full Suite | `npx playwright test --workers=1 --global-timeout=420000 --reporter=list,html,json` (port `3122`) | **PASS** | **`63` passed, `5` skipped (viewport-gated), `0` failed, `0` flaky** (`2.6m`); `desktop` card navigation `2.2s`, `mobile` `1.9s`; `AUDIT_REPORTS/playwright-results.json` & `playwright-report/index.html` |
| 9×12 Responsive Matrix | `visual-excellence-after-metrics.json` | **PASS** | `108 / 108` checks: `0 px` max overflow, `0` console/page errors |
| `axe-core` WCAG 2.2 AA | `axe-visual-excellence.json` (8 routes × Light/Dark) | **PASS** | **`16 / 16` runs, `0` violations** |
| Lighthouse | Local check (`NOT_INSTALLED`) | **PENDING** | Not installed locally; run against Preview deployment |

---

## 13. Remaining Issues, Notes & External Blockers

1. **Screenshot timing note:** `RbacSandbox.tsx` (2-line contrast token fix) and `VisitorCounter.tsx` (`role="status"` on loading skeleton) were edited after capturing `visual-excellence-after/` PNGs and verified via clean rebuild, `axe-core` (`16/16`, `0` violations), and Playwright (`63/63` executed passing).
2. **CSP Report-Only log observed:** Production server probe logged one `Content-Security-Policy-Report-Only` notice referencing `'unsafe-eval'` (`script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com`). Untouched per strict rule prohibiting CSP changes; review on Vercel Preview alongside `/_vercel/insights`.
3. **Local dev server reminder:** `.next` currently holds a production build (`dFN2TqiaB50PJ_tCA2Ct0`). Clear `.next` or run `$env:NEXT_DIST_DIR=".next-dev"; npm run dev` before starting `next dev` so dev and prod chunks never collide.
4. **External blockers (`PREVIEW_DEPLOYMENT_QA_REPORT.md`):** Vercel Preview branch push, `vercel login` / Dashboard Git linkage, Preview env vars, remote Lighthouse Desktop/Mobile/Playground scores, and real Android Chrome / iOS Safari smoke tests remain pending owner approval.
5. **Final Status:** **READY FOR OWNER APPROVAL** (all edits remain uncommitted on `remediation/audit-fixes-and-qa`; zero commits, pushes, or deployments performed).

---

## 14. Before / After Screenshot References

All historical baseline directories remain untouched:

- **Original Baseline (`20` PNGs):** `AUDIT_REPORTS/screenshots/baseline/`
- **Phase 1 UI Refinement (`22` PNGs):** `AUDIT_REPORTS/screenshots/ui-refinement/` (`ui-refinement-metrics.json`)
- **Visual Excellence Before (`33` PNGs):** `AUDIT_REPORTS/screenshots/visual-excellence-before/` (`visual-excellence-before-metrics.json`)
- **Visual Excellence After (`33` PNGs):** `AUDIT_REPORTS/screenshots/visual-excellence-after/` (`visual-excellence-after-metrics.json`)
  - Key verified pairs: `desktop-1440-work_shynr-light.png`, `mobile-390-work_shynr-light.png`, `desktop-1440-footer-light.png`, `desktop-1440-footer-dark.png`, `desktop-1440-about-journey-light.png`, `desktop-1440-playground-ats-light.png`, `desktop-1440-home-light.png`, `desktop-1440-home-dark.png`.
