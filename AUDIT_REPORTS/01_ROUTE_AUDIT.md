# Phase 1 — Complete Website & Route Audit

**Audit Base URL:** `http://127.0.0.1:3105` (`next start` production server, Chromium `147.0.7727.15`)  
**Scope:** All 12 public App Router pages, 4 permanent redirects, 11 metadata/API/error routes, direct access & reload, asset integrity, console/runtime errors, and live deployment parity check.

---

## 1. Public Page Route Matrix

| Route | HTTP | Reload | `<title>` Verified | `<h1>` Count & Text | Overflow (`px`) | Console / Page Errors | Broken Images (Scrolled) | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | `200` | `200` | `Shivam Singh — Software Engineer` | `1` — `Engineering systems that ship.` | `0` | `0` / `0` | N/A (SVG/WebGL) | **PASS** |
| `/work` | `200` | `200` | `Selected Work \| Shivam Singh` | `1` — `Selected Work` | `0` | `0` / `0` | Verified on cards | **PASS** |
| `/work/shynr` | `200` | `200` | `Shynr — HRMS & Job Portal — Case Study \| Shivam Singh` | `1` — `Shynr — HRMS & Job Portal` | `0` | `0` / `0` | `0` / `5` broken (`0` when scrolled) | **PASS** |
| `/work/kanpur-architects-association` | `200` | `200` | `Kanpur Architect Association — Case Study \| Shivam Singh` | `1` — `Kanpur Architect Association` | `0` | `0` / `0` | `0` / `11` broken | **PASS** |
| `/work/aao-seekhe` | `200` | `200` | `AaoSeekhe — Case Study \| Shivam Singh` | `1` — `AaoSeekhe` | `0` | `0` / `0` | `0` / `3` broken | **PASS** |
| `/work/sharepoint-knowledge-hub` | `200` | `200` | `Enterprise SharePoint Knowledge Hub — Case Study \| Shivam Singh` | `1` — `Enterprise SharePoint Knowledge Hub` | `0` | `0` / `0` | `0` (inline SVGs) | **PASS** |
| `/work/pledge-portal-qa` | `200` | `200` | `PLEDGE Portal — QA & Verification — Case Study \| Shivam Singh` | `1` — `PLEDGE Portal — QA & Verification` | `0` | `0` / `0` | `0` (inline SVGs) | **PASS** |
| `/experience` | `200` | `200` | `Experience \| Shivam Singh` | `1` — `Experience` | `0` | `0` / `0` | `0` | **PASS** |
| `/about` | `200` | `200` | `Manifesto \| Shivam Singh` | `1` — `Systems over Symptoms.` | `0` | `0` / `0` | `0` | **PASS** |
| `/playground` | `200` | `200` | `Engineering Playground \| Shivam Singh` | `1` — `Interactive models` | `0` | `0` / `0` | `0` | **PASS** |
| `/contact` | `200` | `200` | `Contact \| Shivam Singh` | `1` — `Let's build systems.` | `0` | `0` / `0` | `0` | **PASS** |
| `/resume` | `200` | `200` | `Resume \| Shivam Singh` | `1` — `Shivam Singh` | `0` | `0` / `0` | `0` | **PASS** |

*Note on lazy images:* During the initial unpaused scroll-to-bottom pass on `/work/shynr`, `/_next/image?...04-admin-dashboard.png` had not yet finished decoding before returning to `y=0`; a follow-up step-scroll pass confirmed all `5/5` images on `/work/shynr`, `11/11` on `/work/kanpur-architects-association`, and `3/3` on `/work/aao-seekhe` decode with `naturalWidth > 0`.

---

## 2. Redirects, Metadata, Error & API Routes

| Route / Endpoint | Method | Status | Content-Type / Location | Notes |
| --- | --- | --- | --- | --- |
| `/manifesto` | GET | `308` | `→ /about` | Permanent redirect verified |
| `/labs` | GET | `308` | `→ /playground` | Permanent redirect verified |
| `/projects` | GET | `308` | `→ /work` | Permanent redirect verified |
| `/cv` | GET | `308` | `→ /resume` | Permanent redirect verified |
| `/definitely-missing` | GET | `404` | `text/html; charset=utf-8` | Renders `NotFound` (`Page not found`), `noindex` |
| `/robots.txt` | GET | `200` | `text/plain` | Disallows `/api/`, points to `sitemap.xml` |
| `/sitemap.xml` | GET | `200` | `application/xml` | Lists all 12 static + SSG pages |
| `/manifest.webmanifest` | GET | `200` | `application/manifest+json` | PWA manifest verified |
| `/resume.pdf` | GET | `200` | `application/pdf` | Served inline (`Content-Disposition: inline`) |
| `/icon.svg` | GET | `200` | `image/svg+xml` | Verified |
| `/apple-icon` | GET | `200` | `image/png` | Verified |
| `/opengraph-image` | GET | `200` | `image/png` | Verified |
| `/twitter-image` | GET | `200` | `image/png` | Verified |
| `/work/[slug]/opengraph-image` | GET | `200` | `image/png` | Verified (`/work/shynr/opengraph-image`) |
| `/api/analytics` | GET | `200` | `application/json` | Returns structured `AnalyticsResult` |
| `/api/contact` | GET | `405` | `application/json` | Properly rejects GET (`Allow: POST`) |

---

## 3. Links, Case Sensitivity, Trailing Slashes & Production Parity

- **External links:** Across all 12 routes, `0` external `target="_blank"` links lacked `rel="noopener"`; all tested external links carry `rel="noopener noreferrer"` and screen-reader `(opens in a new tab)`.
- **Trailing slashes:** Next.js default behavior redirects `/work/` → `/work` (`308`).
- **Case sensitivity:** Dynamic `[slug]` enforces lowercase exact matches with `dynamicParams = false`; unknown slugs return `404`.
- **Live Vercel Parity Check (`https://myportfolio-gilt-xi-63.vercel.app/`):**
  - `/` returns `200`, `/contact` returns `200`.
  - `/api/analytics` returns `404` on live Vercel because Vercel Production is still serving `f323e5e` (`2026-11-20`), while `origin/main` is at `c11f415`. This requires re-syncing/deploying on Vercel (outside local code scope).
