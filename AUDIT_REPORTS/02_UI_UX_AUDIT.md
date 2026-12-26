# Phase 2 — UI/UX & Visual Design Audit

**Inspection Method:** Visual screenshot inspection (Dark & Light themes, Desktop `1440×900`, Mobile `320×568` / `390×844`) + CSS/Tailwind design token review (`src/app/globals.css`, `tailwind.config.ts`) + component audit.

---

## 1. Visual Direction & Design System Assessment

### Strengths
- **Editorial Identity:** Strong typographic pairing (`Instrument Serif` display + `Geist Sans` body + `Geist Mono` labels/metadata) self-hosted from `@fontsource`.
- **Cohesive Token Architecture (`src/app/globals.css`):** Warm obsidian dark (`#0E0E0D` / `#161614`) and warm paper light (`#F3F1EC` / `#FBFAF7`) with vermilion-orange accent (`#FF5E1F` dark, `#C2410C` light). Pre-paint theme initialization avoids theme flicker.
- **Purposeful Diagrams & Hierarchy:** Clean corner-bracket project frames, blueprint grids, structured case-study challenge cards, and honest confidential/QA disclaimers (`SharePoint Knowledge Hub`, `PLEDGE QA`).
- **Reduced Motion Support:** `MOTION_BOOT_SCRIPT`, CSS `@media (prefers-reduced-motion: reduce)`, and JS `useReducedMotion()` respected across GSAP, Lenis, CSS transitions, and WebGL canvases.

---

## 2. Specific UI/UX & Visual Bugs Identified

| ID | Severity | Location | Finding | Impact |
| --- | --- | --- | --- | --- |
| **UI-01** | **P1 (High)** | `src/components/engineering/WorkAssistant.tsx:154` | Hardcoded `<strong className="text-white">TypeScript, Next.js, React, Node.js, and MongoDB</strong>` inside the fallback mismatch box. Verified in screenshot `light-work-assistant-mismatch.png`: `rgb(255, 255, 255)` over `#EEEDE8` light surface (~`1.1:1` contrast). | Core tech stack becomes unreadable in Light Theme. |
| **UI-02** | **P1 (High)** | `src/components/engineering/WorkAssistant.tsx:65` | Search submit button uses `bg-accent text-bg hover:bg-accent/10`. Hovering keeps `text-bg` (`rgb(243,241,236)` light / `rgb(14,14,13)` dark) over `rgba(194,65,12,0.1)` / `rgba(255,94,31,0.1)`, washing out the label (`SEARCH`). Verified in `light-work-assistant-mismatch.png`. | Submit CTA text disappears on hover/focus. |
| **UI-03** | **P2 (Medium)** | `src/lib/og.tsx:28,80` | OG card gradient (`rgba(0,184,212,0.22)`) and step divider (`rgba(0,229,255,0.5)`) still use legacy cyan from the prior theme instead of the current `#FF5E1F` vermilion accent. | Social preview brand mismatch with the live site. |
| **UI-04** | **P2 (Medium)** | `src/app/page.tsx:59`, `WorkAssistant.tsx`, `Footer.tsx:11`, `SectionNav.tsx:71`, `ContactForm.tsx:164` | Several standalone buttons/tabs fall below 40–44 px touch height on mobile (`SayHiChip` `32px`, `WorkAssistant` SEARCH `34px` + suggestion chips `34px`, Footer links `32px`, mobile `SectionNav` chips `36px`, `Copy` email `36px`). | Suboptimal mobile tap ergonomics. |
| **UI-05** | **P2 (Medium)** | `src/components/engineering/playgrounds/GeofencingLab.tsx:419-443` | Uses literal Unicode emojis (`🏢`, `🟢`, `🟡`, `🔴`) on preset pills and `min-h-[420px]` box height, clashing with the refined mono/lucide engineering aesthetic used by `GeoLab.tsx`. (Fallback-only component, but visible whenever WebGL is unsupported/disabled.) | Visual inconsistency when WebGL falls back to 2D. |
| **UI-06** | **P3 (Low)** | `src/components/ui/WavingLandingModal.tsx:15,67` | Defaults in component props still use `"cyan"` (`#00E5FF`) (`IntroPosterButton` explicitly overrides `defaultTheme="terracotta"`), and inline Tailwind classes use `text-cyan-400` / `ring-cyan-400` instead of theme tokens. | Minor legacy cyan accent inside the modal chrome. |
| **UI-07** | **P3 (Low)** | `src/components/engineering/labs/QaStateMachine.tsx:59-67` | Duplicate JSX conditional (`{i < 2 && ...}` followed by `{i === 2 && ...}` rendering identical `→` spans). | Code/template clutter. |

---

## 3. Baseline Screenshots Captured
- `AUDIT_REPORTS/screenshots/baseline/desktop-home.png` (Light theme `1440×900`)
- `AUDIT_REPORTS/screenshots/baseline/desktop-home-dark.png` (Dark theme `1440×900`)
- `AUDIT_REPORTS/screenshots/baseline/mobile-320x568-home.png`
- `AUDIT_REPORTS/screenshots/baseline/desktop-playground.png`
- `AUDIT_REPORTS/screenshots/baseline/mobile-320x568-playground.png`
- `AUDIT_REPORTS/screenshots/baseline/light-work-assistant-mismatch.png` (Visual evidence of `UI-01` & `UI-02`)
