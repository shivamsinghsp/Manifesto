# Phase 9 — Accessibility Audit (WCAG 2.2 AA Baseline)

**Inspection Method:** Automated DOM & ARIA inspection across all 12 routes + Light/Dark computed contrast checks (`baseline-audit.mjs` & `verify-details.mjs`) + manual keyboard/ARIA code review. (`@axe-core/playwright` not installed in workspace dependencies; full automated axe-core scan marked `NOT TESTED` without extra package installation.)

---

## 1. Cross-Route Semantic & ARIA Verification

| Check | Scope | Result | Notes |
| --- | --- | --- | --- |
| Single `<h1>` per page | All 12 routes | **PASS** | Exactly 1 `<h1>` on every route |
| Heading hierarchy (`h1` → `h2` → `h3`) | All 12 routes | **PASS** | `0` skipped heading levels (`headingSkips: []`) across all 12 routes |
| Landmarks (`banner`, `nav`, `main`, `contentinfo`) | All 12 routes | **PASS** | Every route has `1` `<main id="main" tabIndex={-1}>`, `1` top-level `<footer>`, `1` top-level site `<header>`, plus `<nav>` with distinct `aria-label`s (`Primary`, `Mobile`, `Case study sections`, `More case studies`, `On this page`) |
| Skip Link | All routes (`SkipLink.tsx`) | **PASS** | `"Skip to content"` → `#main`, verified by Playwright keyboard Tab + Enter test |
| Images missing `alt` / unlabelled `role="img"` | All 12 routes | **PASS** | `0` images missing `alt`; `0` `role="img"` elements missing `aria-label` |
| Unlabelled `<button>` / form inputs | All 12 routes | **PASS** | `0` unlabelled buttons or inputs found |
| Reduced motion compliance | Site-wide | **PASS** | Boot script, CSS `@media`, `useReducedMotion()`, 3D scenes, Lenis, Preloader, and Mascot all honor reduced motion |
| Decorative 3D & terminal hiding | `HeroCanvas`, `SkillsSection`, `TypedLine`, `Mascot`, `ChipPhysics` | **PASS** | Marked `aria-hidden="true"`; semantic alternatives (`HeroSteps`, `<dl>` skill groups, `ul.sr-only` stack list) exposed to assistive tech |

---

## 2. WCAG 2.2 AA Violations & Accessibility Defects Found

| ID | Severity | WCAG Criterion | Location | Defect & Evidence |
| --- | --- | --- | --- | --- |
| **A11Y-01** | **P1 (High)** | `1.4.3` Contrast (Minimum) | `src/components/engineering/WorkAssistant.tsx:154` | `<strong className="text-white">` renders `rgb(255,255,255)` over light background `#F3F1EC` / `#EEEDE8` (~`1.1:1` contrast) in Light Mode. **Verified in screenshot `light-work-assistant-mismatch.png`.** |
| **A11Y-02** | **P1 (High)** | `1.4.3` Contrast (Minimum) | `src/components/engineering/WorkAssistant.tsx:65` | `SEARCH` button uses `bg-accent text-bg hover:bg-accent/10`. On hover/focus-hover, `text-bg` (`rgb(243,241,236)` light / `rgb(14,14,13)` dark) sits on translucent `10%` accent fill (~`1.2:1` contrast), rendering the label unreadable. |
| **A11Y-03** | **P2 (Medium)** | `2.1.1` Keyboard / `2.4.7` Focus Visible | `src/components/engineering/playgrounds/GeofencingLab.tsx:120-127, 299-303` | In the 2D SVG fallback, `handleKeyDown` on `<g role="slider" tabIndex={0}>` moves the pin on `ArrowUp`/`ArrowDown` **without calling `e.preventDefault()`** (causing unintended page scrolling) and strips focus outline (`outline-none focus-visible:outline-none`), violating WCAG `2.4.7` Focus Visible! |
| **A11Y-04** | **P2 (Medium)** | `2.5.8` Target Size (Enhanced `44px` best practice) | `page.tsx:59`, `WorkAssistant.tsx:65,81`, `Footer.tsx:11`, `SectionNav.tsx:71`, `ContactForm.tsx:164` | Standalone mobile interactive controls measure `32px–36px` tall (`SayHiChip` `32px`, `WorkAssistant` buttons `34px`, `SectionNav` chips `36px`, Footer links `32px`, `Copy` button `36px`). While >`24px` (WCAG 2.2 AA minimum `2.5.8`), raising standalone controls to `>=40–44px` matches the site's `44px` touch target contract used in `Header`/`MobileNav`. |
| **A11Y-05** | **P3 (Low)** | `1.3.1` / `4.1.2` Landmark Clarity | `src/app/work/[slug]/page.tsx:266`, `src/components/case-study/SectionNav.tsx:58,83` | `SectionNav` renders two `<nav aria-label="Case study sections">` elements (mobile sticky bar + desktop 2xl rail, hidden via CSS `2xl:hidden` / `hidden 2xl:block`). Display CSS hides the inactive one from the accessibility tree, so only one is exposed at any viewport width; verified safe. |
| **A11Y-06** | **P3 (Low)** | `1.1.1` / Decoration | `src/components/ui/WavingLandingModal.tsx:194` | `Palette` icon inside the Theme label pill lacks `aria-hidden="true"` (and `X` close icon inside `ENTER PORTFOLIO` lacks `aria-hidden="true"`). Also uses `focus:ring-cyan-400` rather than site focus token. |

*Note on `RbacSandbox` & `QaStateMachine`:* Both implement `role="radiogroup"` with `role="radio"` and `aria-checked`, plus `aria-live="polite"` status readouts. `MobileNav` correctly uses `inert={!open}`, focus trapping, `Escape` dismissal, and restores focus to `Open menu`.
