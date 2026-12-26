# Phase 5 — Interactive Engineering Playground & Feature QA

**Tested Environment:** Local production server (`next start -p 3105`) + Vitest unit suite (`src/lib/geo.test.ts`, `src/lib/search.test.ts`, `src/lib/contact.test.ts`).  
**Note on Voice Assistant:** Hume AI Voice Assistant is documented accurately on `/playground` (`EXPERIMENT_06`) as an external architectural breakdown of a separate calling-agent experiment (no live microphone/WebSocket integration exists in this portfolio codebase, so microphone permissions are never requested).

---

## 1. Geofencing Lab (`GeoLab.tsx` + `GeofencingLab.tsx` + `src/lib/geo.ts`)

| Test Case | Expected Behavior | Observed Result | Status |
| --- | --- | --- | --- |
| Map & Haversine initialization | Renders Kanpur office `(26.4499, 80.3319)`, radius `150m`, default offset `(90, -60)` | Verified (`Inside geofence`, Haversine distance & coords live) | **PASS** |
| Preset buttons (`At office`, `Inside`, `Near edge`, `Outside`) | Updates offset and status across all 3 tiers | `At office` → `0.0m Inside`; `Near edge` → `140.0m Near boundary`; `Outside` → `212.1m Outside` | **PASS** |
| Radius slider / `+` & `-` keyboard | Clamps between `25m` and `400m` | `clamp(r, 25, 400)` enforced in `GeoLab.tsx:64` | **PASS** |
| Walk simulation toggle (`Play`/`Pause`) | Animates orbit & cancels `requestAnimationFrame` on unmount/pause | Verified cleanup in `useEffect` (`GeoLab.tsx:89`) | **PASS** |
| Haversine unit edge cases (`geo.test.ts`) | Identical point = 0m, antipodes ~πR, poles (`±90`), dateline (`±180`), boundary rules | 13 / 13 unit tests passed | **PASS** |
| 2D fallback (`GeofencingLab.tsx`) keyboard & UI | Arrow keys move marker without scrolling page; visual parity | **DEFECT (`QA-01`):** `handleKeyDown` on `<g role="slider">` omits `e.preventDefault()`, so ArrowUp/Down scrolls the page while moving the pin; uses emoji labels & duplicate `haversine.ts` wrapper (`min=50m` vs `25m` in `GeoLab`) | **PARTIAL** |

---

## 2. RBAC Sandbox (`RbacSandbox.tsx`)

| Test Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| `Super Admin (100)` | `8 of 8 actions` allowed | `Super Admin (100) can perform 8 of 8 actions` | **PASS** |
| `Sub Admin (50)` | `6 of 8 actions` allowed | `Sub Admin (50) can perform 6 of 8 actions` | **PASS** |
| `Employee (20)` (default) | `4 of 8 actions` allowed | `Employee (20) can perform 4 of 8 actions` | **PASS** |
| `User (10)` | `2 of 8 actions` allowed | `User (10) can perform 2 of 8 actions` | **PASS** |
| Scope disclosure | Clearly states model vs real server enforcement | `LabFrame` note clearly states it is an illustrative model of Shynr's role hierarchy (frontend simulation only) | **PASS** |

---

## 3. ATS Pipeline Board (`AtsBoard.tsx`)

| Test Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| Initial columns & counts | Pending (2), Reviewed (1), Shortlisted (1) | Verified in DOM | **PASS** |
| Keyboard/Button stage transition | Advancing Candidate A moves card to `Reviewed`, disables/enables boundary buttons, logs model status | `Candidate A: Pending → Reviewed · status email queued (model)` | **PASS** |
| Drag-and-drop column drop handlers | `onDragStart`, `onDragOver` (`preventDefault`), `onDrop` move card | Present (`AtsBoard.tsx:41-59`); works alongside accessible keyboard buttons | **PASS** |
| Rapid state updates | Moving card updates stage safely without duplicate IDs | **DEFECT (`QA-02`):** `move()` uses closure `cards.find(...)` outside `setCards` updater and reads/sets same card cleanly for single clicks, though `cards` closure would go stale if batched twice in one tick | **PASS (minor)** |

---

## 4. QA State Machine Simulator (`QaStateMachine.tsx`)

| Test Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| Illegal transition (`Applicant` tries `Approve`) | Blocked with clear error log | `BLOCKED "Approve" is not valid from Draft` | **PASS** |
| Legal transition (`Applicant` `Submit application` from `Draft`) | Transitions to `Submitted` & logs `PASS` | `PASS Applicant: Draft → Submitted` | **PASS** |
| Wrong-role transition (`Admin` tries `Approve` at `Under Review`) | Blocked (`needs Approver`) | Logic verified (`QaStateMachine.tsx:33-38`) | **PASS** |
| Reset to `Draft` | Resets active state and clears log | Verified | **PASS** |

---

## 5. Rate Limiter Visualizer (`RateLimiterLab.tsx`)

| Test Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| First 5 requests | Logged `200 OK · remaining 4..0` | Verified | **PASS** |
| 6th request in active 10s window | Logged `429 Too Many Requests · retry in Xs` | Verified (`rateLimiterBlockedAt6: true`) | **PASS** |
| Timer cleanup | `clearInterval` on unmount | Verified (`RateLimiterLab.tsx:21-24`) | **PASS** |
| Window boundary behavior | Auto-resets after `10_000ms` via `200ms` ticker | Verified; `src/lib/rate-limit.ts` also covered by 3 unit tests | **PASS** |

---

## 6. "Ask Shivam's Work" (`WorkAssistant.tsx` & `src/lib/search.ts`)

| Test Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| Empty query | Submit disabled | `emptySubmitDisabled: true` | **PASS** |
| XSS payload (`<script>window.__xss=1</script>`) | Escaped as React text, zero script execution | `xssExecuted: false`, rendered safely inside `&ldquo;...&rdquo;` | **PASS** |
| Valid query (`geofencing`, `MongoDB`, etc.) | Returns scored entries + case study links | Verified in UI + 4 unit tests in `search.test.ts` | **PASS** |
| Clear / Reset search | Clears query & results and focuses input | Verified (`WorkAssistant.tsx:35-40`) | **PASS** |
| Unknown query fallback styling | Readable highlight & clear fallback | **FAIL (`UI-01`, `UI-02`):** `text-white` makes tech stack invisible in Light Mode; `SEARCH` button hover `hover:bg-accent/10` makes white/cream `text-bg` unreadable | **FAIL** |
