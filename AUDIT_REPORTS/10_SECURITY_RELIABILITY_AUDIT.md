# Phase 11 — Security & Reliability Audit (Baseline)

**Scope:** Headers, XSS/injection paths, API routes (`/api/contact`, `/api/analytics`), rate limiting, secret handling, third-party scripts, dependency advisories (`npm audit`), error boundaries, and graceful degradation.

---

## 1. Security Posture Verification

| Area | Finding | Status |
| --- | --- | --- |
| **Client Secret Exposure** | `RESEND_API_KEY`, `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` are read strictly inside server routes/libs (`src/app/api/contact/route.ts`, `src/lib/analytics.ts`). Only `NEXT_PUBLIC_SITE_URL` is client-exposed. `.gitignore` excludes `.env*` (`!.env.example`). | **PASS** |
| **`.env.example` Hygiene** | Verified clean (`RESEND_API_KEY=` and `VERCEL_API_TOKEN=` empty) after earlier cleanup from `.env.example` into `.env.local`. | **PASS** |
| **`dangerouslySetInnerHTML` Usage** | 1) `layout.tsx`: `JSON.stringify(data).replace(/</g, "\\u003c")` (build-time static JSON-LD only). 2) `ArchitectureDiagram.tsx` & `ProjectMedia.tsx`: `readPublicSvg()` strictly allows first-party `/diagrams/*.svg` under `public/`, rejects `..`, and strips XML comments/prologs. No user input reaches any raw HTML sink. | **PASS** |
| **Contact API (`/api/contact`)** | Zod schema validation (`contactSchema`), `12_000` byte `Buffer.byteLength` cap (`413`), honeypot + timing guard (`minFillMs: 2500`), fixed-window IP rate limiter (`5` / `10 min` → `429` + `Retry-After`), `10_000` ms timeout with `clearTimeout` cleanup, `GET` returns `405`. | **PASS** |
| **Analytics API (`/api/analytics`)** | Clamps `days` query param (`1..90`), `6_000` ms `AbortController` timeout, `try/catch/finally` cleanup, stale cache fallback on transient upstream failure, never leaks tokens or raw stack traces. | **PASS** |
| **External Links (`target="_blank"`)** | `100%` include `rel="noopener noreferrer"`. | **PASS** |
| **Security Headers (`next.config.mjs`)** | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. | **PARTIAL** (missing CSP — see `SEC-01`) |

---

## 2. Specific Security & Reliability Findings

| ID | Severity | Location | Finding | Recommendation |
| --- | --- | --- | --- | --- |
| **SEC-01** | **P2 (Medium)** | `next.config.mjs` | No `Content-Security-Policy` header is configured. Because `layout.tsx` uses inline `<Script id="motion-boot">`, `next-themes` injects an inline theme-boot script, `<JsonLd />` uses inline `<script type="application/ld+json">`, Three.js/WebGL needs `blob:` / `data:` or WebGL context, and `@vercel/analytics` loads `/_vercel/insights/script.js` (`va.vercel-scripts.com` in dev), a pragmatic CSP is needed. | Add a carefully scoped `Content-Security-Policy` header in `next.config.mjs` (`default-src 'self'`, `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob:`, `font-src 'self' data:`, `connect-src 'self' https://vitals.vercel-insights.com`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`). Verify zero CSP console errors across all routes + 3D scenes in Chromium! |
| **SEC-02** | **P2 (Medium)** | `src/app/api/analytics/route.ts` | `GET /api/analytics` currently has no per-IP rate limiting (unlike `/api/contact`). Although upstream fetches use Next.js `revalidate: 300`, a caller hitting `?days=1..90` rapidly could bypass cache keys across 90 day variants or unconfigured `no-store` responses. | Apply `rateLimit` (e.g., `60` req / `1 min` per IP) and restrict `days` to safe preset/clamped values (`30` default) so repeated polling cannot abuse the serverless route or Vercel API quota. |
| **SEC-03** | **P3 (Low)** | `src/lib/rate-limit.ts` | In-memory `Map` resets on cold serverless starts / across Vercel instances (already transparently documented in comments & README). Acceptable for a personal portfolio; Upstash Redis noted if distributed strictness is ever needed. | Documented; no code change required unless Redis is provisioned. |
| **SEC-04** | **P3 (Low)** | `package-lock.json` (`npm audit`) | `npm audit` reports `10` transitive dev/tooling advisories (`cross-spawn`, `brace-expansion`, `@typescript-eslint/*`, `minimatch`, `postcss-selector-parser`, `semver`). `0` known vulnerabilities in direct runtime production dependencies verified, and updating `@typescript-eslint` / ESLint major requires careful config migration. | Record accurately; leave ESLint 8 untouched unless upgrading major toolchain intentionally (avoid breaking Rule 8 / build). |
