# Phase 12 — Code Quality & Architecture Audit (Baseline)

**Inspected Areas:** Component boundaries, TypeScript strictness, ESLint compliance, duplicate code, dead/unused code, state/hook hygiene, and CSS/formatting drift.

---

## 1. Architecture & Code Health Summary

| Check | Baseline Result | Notes |
| --- | --- | --- |
| TypeScript (`tsc --noEmit`) | **PASS** (`0` errors) | `strict: true`; `career.ts` single-source-of-truth strictly typed |
| ESLint (`eslint . --max-warnings 0`) | **PASS** (`0` warnings / `0` errors) | `next/core-web-vitals` + `next/typescript` |
| Unit Tests (`vitest run`) | **PASS** (`7` files, `40 / 40` tests) | Covers dates, geo, search, career facts integrity, resume parity, capabilities parity, contact schema + rate-limit |
| Prettier (`prettier --check .`) | **FAIL** (`139` files flagged) | Largely Windows CRLF vs LF / minor formatting drift across docs & `src/` |

---

## 2. Code Quality & Technical Debt Findings

| ID | Severity | Location | Finding | Recommendation |
| --- | --- | --- | --- | --- |
| **CQ-01** | **P2 (Medium)** | `src/lib/haversine.ts` & `src/components/engineering/playgrounds/GeofencingLab.tsx` | `GeofencingLab.tsx` still imports legacy `haversineDistance` (`src/lib/haversine.ts`) and re-implements local tangent projection (`METERS_PER_DEG_LAT`, `METERS_PER_DEG_LON`) and inline 3-tier threshold checks (`distance >= radiusMeters * 0.82 || ...`) instead of reusing `haversineMeters`, `fromLocalMeters`, and `classifyGeofence` from `src/lib/geo.ts` (unlike `GeoLab.tsx` which uses `geo.ts`). | Reuse `classifyGeofence`, `fromLocalMeters`, and `haversineMeters` from `src/lib/geo.ts` inside `GeofencingLab.tsx` (keep `src/lib/haversine.ts` exported if `geo.test.ts` tests it, or consolidate cleanly). |
| **CQ-02** | **P2 (Medium)** | `src/components/engineering/labs/AtsBoard.tsx:26-30` | `move()` computes `const c = cards.find(...)` from stale component state closure outside `setCards((cs) => ...)` updater; rapid consecutive transitions in one frame would log stale stage labels. | Keep pure functional transition or compute from current card before dispatching safely; minor state hygiene cleanup. |
| **CQ-03** | **P3 (Low)** | `src/components/engineering/labs/QaStateMachine.tsx:59-67` | Duplicate JSX conditional (`{i < 2 && ...}` + `{i === 2 && ...}` rendering identical `→` separator). | Simplify to `{i < 3 && (...)}`. |
| **CQ-04** | **P3 (Low)** | `src/components/ui/WavingLandingModal.tsx` | `848`-line `waving-portfolio-landing.tsx` + `296`-line modal (`IntroPosterButton` lazy-loads it cleanly via `next/dynamic`), but `WavingLandingModal.tsx` still defaults to legacy `"cyan"` theme & `text-cyan-400` / `ring-cyan-400` focus classes and missing `aria-hidden="true"` on decorative icons. | Align focus/icon accents to portfolio tokens (`text-accent-text`, `focus-visible:ring-accent`) and mark decorative icons `aria-hidden="true"`. |
| **CQ-05** | **P3 (Low)** | `src/lib/analytics.ts:44` | `inMemoryStaleCache` is module-level (`AnalyticsData | null`), which could theoretically serve stale `days !== 30` data if someone queried `/api/analytics?days=7` then `?days=30` during a transient failure. | Key stale cache by `days` (`Map<number, AnalyticsData>`) and validate/normalize cleanly. |
| **CQ-06** | **P3 (Low)** | Repo-wide Prettier | `npm run format:check` fails across `139` files (mostly line endings on Windows). | Run targeted formatting on modified files (avoid massive noisy CRLF whitespace diffs across 139 untouched files unless normalized intentionally). |
