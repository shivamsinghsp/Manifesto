# Phase 0 — Environment Discovery & Project Baseline

**Audit Date:** 2026-12-25  
**Repository:** `e:\MyProjects\portfolio` (`shivamsinghsp/Manifesto`)  
**Git Branch / Commit:** `main` @ `c11f415`  
**Live URL (Observed):** `https://myportfolio-gilt-xi-63.vercel.app/` (currently serving older commit `f323e5e` before telemetry additions; local workspace is at `c11f415`)

---

## 1. Environment & Tooling Versions

| Item | Observed Value |
| --- | --- |
| OS | Windows |
| Node.js | `v24.22.3` |
| Package Manager | `npm` `11.19.1` (`package-lock.json` present) |
| Framework | Next.js `15.5.29` (App Router) |
| UI Runtime | React `19.3.1` / React DOM `19.3.1` |
| Language | TypeScript `^5` (`strict: true`, `noEmit: true`) |
| Styling | Tailwind CSS `^3.4.1` + CSS Custom Properties (`src/app/globals.css`), `postcss ^8.5.33` |
| Testing | Vitest `^5.1.0`, Playwright `^1.64.1` (Chromium `1248` installed locally) |
| Linting / Formatting | ESLint `^8` (`next/core-web-vitals`, `next/typescript`, `--max-warnings 0`), Prettier `^3.10.1` + `prettier-plugin-tailwindcss` |

---

## 2. Technology Stack & Dependencies

### Production Dependencies (`package.json`)
- **Framework & UI:** `next@^15.5.29`, `react@^19.3.1`, `react-dom@^19.3.1`, `next-themes@^0.4.6`, `lucide-react@^1.39.0`, `cmdk@^1.1.1`
- **Styling Helpers:** `clsx@^2.1.1`, `tailwind-merge@^3.6.0`
- **Fonts (Self-hosted):** `@fontsource/instrument-serif@^5.3.0`, `@fontsource-variable/geist@^5.3.0`, `@fontsource-variable/geist-mono@^5.3.0`
- **3D & WebGL:** `three@^0.182.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`
- **Motion & Physics:** `gsap@^3.15.1`, `lenis@^1.3.27`, `matter-js@^0.20.0`
- **Validation, Email & Telemetry:** `zod@^4.6.7`, `resend@^6.25.0`, `@vercel/analytics@^2.0.1`

### Dev Dependencies (`package.json`)
- `@playwright/test@^1.64.1`, `@types/matter-js@^0.19.8`, `@types/node@^22.20.5`, `@types/react@^19.3.0`, `@types/react-dom@^19.3.0`, `@types/three@^0.182.0`, `eslint@^8`, `eslint-config-next@^15.5.29`, `postcss@^8.5.33`, `prettier@^3.10.1`, `prettier-plugin-tailwindcss@^0.8.1`, `tailwindcss@^3.4.1`, `typescript@^5`, `vitest@^5.1.0`

---

## 3. Architecture Overview

- **Routing:** Next.js 15 App Router under `src/app/`. All content pages are statically prerendered (`Static` or `SSG` via `generateStaticParams` with `dynamicParams = false`). Only API endpoints (`/api/analytics`, `/api/contact`) are dynamic server routes (`runtime = "nodejs"`).
- **Single Source of Truth (`src/content/`):**
  - `career.ts`: Canonical career timeline, roles, project assignments, education, recognitions, availability. Enforced by `src/content/career.test.ts` (forbids restating dates/durations in non-career files).
  - `projects.ts`: 5 projects (`shynr`, `kanpur-architects-association`, `aao-seekhe`, `sharepoint-knowledge-hub`, `pledge-portal-qa`) enriched via `withCareer()`.
  - `skills.ts` & `capabilities.ts`: Tech stack clusters & hero engine capability nodes (cross-checked by `capabilities.test.ts`).
  - `knowledge.ts` & `src/lib/search.ts`: Verified portfolio QA search corpus powering "Ask Shivam's work" and the Cmd+K palette.
  - `resume.ts` & `scripts/resume-pdf.mjs`: Web resume (`/resume`) and Playwright-generated PDF (`public/resume.pdf`).
  - `site.ts`: Identity, email, socials, navigation links, feature flags (`mascot: true`), `SITE_URL`.
- **State Management:** Minimal React component state plus a tiny `useSyncExternalStore` external store (`src/lib/hero-store.ts`) coordinating scroll step progress between `HeroSteps` and `EngineScene` without per-frame React re-renders.
- **Database / Auth:** None in this portfolio repo (static TypeScript content modules; contact & analytics are stateless API integrations with an in-memory fixed-window rate limiter in `src/lib/rate-limit.ts`).
- **External Services & Env Vars (`.env.example` / `.env.local`):**
  - `NEXT_PUBLIC_SITE_URL` (optional; defaults to `https://myportfolio-gilt-xi-63.vercel.app`)
  - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (Resend email delivery in `POST /api/contact`)
  - `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` (Vercel Web Analytics API readout in `GET /api/analytics`)
- **Deployment / Config:**
  - `vercel.json`: Not present (standard Next.js auto-detection on Vercel).
  - `next.config.mjs`: Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Strict-Transport-Security`), inline `Content-Disposition` for `/resume.pdf`, 4 permanent redirects (`/manifesto` → `/about`, `/labs` → `/playground`, `/projects` → `/work`, `/cv` → `/resume`), `optimizePackageImports` for `lucide-react` and `@react-three/drei`, AVIF/WebP image config.
  - `middleware.ts`: None.
  - Server Actions: None.
  - CI: `.github/workflows/playwright.yml` runs `npm ci`, `npm run lint`, `npm run type-check`, `npm test`, `npm run build`, `npx playwright install --with-deps chromium`, `npm run test:e2e`.

---

## 4. Discovered Routes (`src/app/`)

### Public Pages (12 rendered routes)
- `/` (`src/app/page.tsx`) — Home (Hero + 01 Featured + 02 Explore + 03 Recent + 04 Stack + 05 Labs + 06 Background + 07 About + 08 Telemetry + CTA)
- `/work` (`src/app/work/page.tsx`) — Selected Work archive
- `/work/[slug]` (`src/app/work/[slug]/page.tsx`) — 5 SSG case studies (`shynr`, `kanpur-architects-association`, `aao-seekhe`, `sharepoint-knowledge-hub`, `pledge-portal-qa`)
- `/experience` (`src/app/experience/page.tsx`) — Experience, Education, Independent, Recognition
- `/about` (`src/app/about/page.tsx`) — Manifesto, Journey, Education, Philosophy
- `/playground` (`src/app/playground/page.tsx`) — 5 interactive models + Voice AI architecture card
- `/contact` (`src/app/contact/page.tsx`) — Contact page & form
- `/resume` (`src/app/resume/page.tsx`) — Web resume & Markdown copy / PDF download

### Metadata, SEO & Special Routes
- `/_not-found` (`src/app/not-found.tsx`)
- `/robots.txt` (`src/app/robots.ts`)
- `/sitemap.xml` (`src/app/sitemap.ts`)
- `/manifest.webmanifest` (`src/app/manifest.ts`)
- `/icon.svg`, `/apple-icon`, `/opengraph-image`, `/twitter-image`
- `/work/[slug]/opengraph-image` (5 SSG routes)

### API Routes
- `POST /api/contact` (`src/app/api/contact/route.ts`) — Zod validation, honeypot + min fill timing, in-memory rate limit (5 / 10 min), Resend delivery.
- `GET /api/analytics` (`src/app/api/analytics/route.ts`) — Calls `getWebAnalyticsStats(days)` (Vercel Web Analytics API).

### Permanent Redirects (`next.config.mjs`)
- `/manifesto` → `/about` (308)
- `/labs` → `/playground` (308)
- `/projects` → `/work` (308)
- `/cv` → `/resume` (308)

---

## 5. Folder Structure Summary

```
.github/workflows/playwright.yml   CI workflow
docs/                              Prior audit/upgrade docs & archive
public/
  diagrams/projects/<slug>/*.svg   15 inlineable SVG architecture/workflow diagrams
  images/projects/<slug>/*.png     33 project screenshots (redacted where needed)
  resume.pdf                       Generated 1-page PDF resume
scripts/resume-pdf.mjs             Playwright PDF generator
src/
  app/                             App Router pages, API routes, metadata/OG routes
  components/
    analytics/                     useVisitorStats, VercelAnalytics, VisitorCounter, VisitorStatsCompact
    case-study/                    Challenges, CountUp, Outcomes, ReadingProgress, SectionNav
    command/                       CommandPalette (cmdk), LazyCommandPalette, events
    engineering/                   WorkAssistant, ArchitectureDiagram, labs/*, playgrounds/*
    footer/                        FooterSandbox, ChipPhysics (matter-js)
    hero/                          ProfileCard, SayHiChip, TypedLine
    layout/                        Header, MobileNav, Footer, SkipLink
    motion/                        ClientChrome, Cursor, Magnetic, MotionToggle, Preloader, RouteTransition, ScrollEffects, SmoothScroll, TransitionLink
    resume/                        CopyMarkdown
    sections/                      HeroCanvas, HeroFallback, HeroSteps, SkillsSection
    theme/                         ThemeProvider, ThemeToggle, useThemeSwitch
    three/                         EngineScene, SkillsScene, GeoScene, palette, textures, useCanvasGovernor, useLazyMount, CanvasErrorBoundary
    ui/                            button, CareerLog, EmailLink, FollowChips, IntroPosterButton, Link, Mascot, ProfilePhoto, ProjectCard, ProjectMedia, SectionHeading, TiltCard, Timeline, WavingLandingModal, waving-portfolio-landing
  content/                         career.ts, projects.ts, skills.ts, capabilities.ts, hero.ts, knowledge.ts, resume.ts, site.ts + tests
  lib/                             analytics.ts, contact.ts, dates.ts, device.ts, geo.ts, haversine.ts, hero-store.ts, motion-preference.ts, og.tsx, rate-limit.ts, search.ts, seo.ts, slug.ts, svg.ts, utils.ts + tests
tests/site.spec.ts                 Playwright E2E suite
```

---

## 6. Initial Baseline Verification & Technical Risks

### Baseline Checks Executed (Prior to Any Audit Code Changes)
- `npm run lint`: **PASS** (`0` warnings, `0` errors)
- `npm run type-check`: **PASS** (`0` errors)
- `npm test` (Vitest): **PASS** (`7` files, `40 / 40` tests)
- `npm run build`: **PASS** (`28 / 28` static pages + `/api/analytics`, `/api/contact`; First Load JS shared: `103 kB`; `/` First Load JS: `193 kB`)
- `npm run format:check`: **FAIL** (`139` files flagged by Prettier, largely Windows CRLF vs LF)
- `npm audit`: `10` transitive vulnerabilities in dev/eslint/tooling tree (`1` critical `cross-spawn`, `1` high `brace-expansion`, `8` moderate in `@typescript-eslint/*`, `minimatch`, `postcss-selector-parser`, `semver`); `0` direct runtime dependency advisories reported as direct.

### Early Technical Risks Flagged for Deeper Phase 1–12 Audits
1. **UI Contrast / Hover Bugs (`WorkAssistant.tsx`):** Hardcoded `text-white` in light mode and `hover:bg-accent/10` with `text-bg` on the Search submit button creates unreadable states.
2. **Analytics Live Deployment Sync & Credentials:** Production site (`myportfolio-gilt-xi-63.vercel.app`) has not yet deployed `3cf7b29`/`c11f415` (`/api/analytics` returns `404` on live URL), and `VERCEL_API_TOKEN` / `VERCEL_PROJECT_ID` are blank locally.
3. **2D Geofencing Lab (`GeofencingLab.tsx`) Edge Cases & Accessibility:** Uses duplicate `haversineDistance` wrapper (`src/lib/haversine.ts`), emoji-prefixed preset buttons, `role="application"` on `<svg>` while keyboard arrow keys on `<g role="slider">` do not call `e.preventDefault()`, and `min-h-[420px]` canvas card sizing on narrow `320px` viewports.
4. **CSP Header Missing (`next.config.mjs`):** Security headers omit `Content-Security-Policy`.
5. **Prettier Drift (`npm run format:check`):** Formatting mismatches across the repository.
6. **Three.js / WebGL Memory & Lifecycle:** Need formal inspection across `EngineScene`, `SkillsScene`, and `GeoScene` (e.g., `GeoScene` mesh/material disposal, `SkillScene` resize/orbit responsiveness, `EngineScene` active step overlays).
7. **Bundle Weight on `/` (`193 kB` First Load JS):** Audit why `/` ships `193 kB` initial JS compared to `/about` (`109 kB`) and `/experience` (`107 kB`).
