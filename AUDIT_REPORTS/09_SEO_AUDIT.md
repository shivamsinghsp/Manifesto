# Phase 10 — SEO & Social Sharing Audit (Baseline)

**Inspected Routes & Modules:** `src/lib/seo.ts`, `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`, `src/app/work/[slug]/opengraph-image.tsx`, `src/lib/og.tsx`, `src/app/not-found.tsx`, `next.config.mjs`.

---

## 1. Metadata, Crawlability & Structured Data Checklist

| Check | Implementation / Evidence | Status |
| --- | --- | --- |
| Unique per-route `<title>` & `<meta name="description">` | Built via `pageMetadata()` (`src/lib/seo.ts`) across all 12 routes | **PASS** |
| Canonical URLs (`alternates.canonical`) | Explicit `path` + `metadataBase` (`SITE_URL`); verified non-duplicate across all 12 routes; `404` page explicitly sets `canonical: null` + `robots: { index: false }` | **PASS** |
| `robots.txt` (`/robots.txt`) | `Allow: /`, `Disallow: ["/api/"]`, `Sitemap: https://myportfolio-gilt-xi-63.vercel.app/sitemap.xml` | **PASS** |
| `sitemap.xml` (`/sitemap.xml`) | Lists all 7 primary routes + all 5 `/work/[slug]` case studies (`12` URLs total) | **PASS** |
| Open Graph & Twitter Cards | Dynamic `1200×630` PNGs generated at `/opengraph-image`, `/twitter-image`, and per-project `/work/[slug]/opengraph-image` | **PASS** |
| Favicon & Web Manifest | `/icon.svg`, `/apple-icon` (`180×180`), `/manifest.webmanifest` all return `200` | **PASS** |
| JSON-LD Structured Data (`layout.tsx:74-121`) | `@graph` containing `WebSite` and `Person` (`name`, `jobTitle`, `address`, `alumniOf`, `hasCredential`, `knowsAbout`, `sameAs`) safely serialized (`</` escaped as `\u003c`); factual only | **PASS** |
| Redirects (`next.config.mjs`) | 308 permanent redirects from `/manifesto`, `/labs`, `/projects`, `/cv` prevent duplicate-content indexing | **PASS** |

---

## 2. SEO & Social Sharing Findings

| ID | Severity | Location | Finding | Recommendation |
| --- | --- | --- | --- | --- |
| **SEO-01** | **P2 (Medium)** | `src/lib/og.tsx:28,80` | `renderOgImage()` uses outdated cyan accent tones (`rgba(0,184,212,0.22)` background glow & `rgba(0,229,255,0.5)` connector lines) alongside the new `#FF5E1F` vermilion accent, and shows a static 5-step row regardless of context. | Align OG card gradient glow and connectors to `#FF5E1F` / `#ACA79D` so social cards match the portfolio's editorial identity cleanly. |
| **SEO-02** | **P3 (Low)** | `src/app/about/page.tsx`, `src/app/work/[slug]/page.tsx` | JSON-LD is global (`WebSite` + `Person` in `layout.tsx`). Adding factual `ProfilePage` / `CreativeWork` JSON-LD on `/about` or `/work/[slug]` is optional; current schema is clean, non-spammy, and sufficient. | Optional enhancement; prioritize only if zero risk of duplicated/misleading entities. |
