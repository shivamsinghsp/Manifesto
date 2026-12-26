# Phase 4 — 3D & WebGL Engineering Audit

**Inspected Modules:**
- `src/components/three/EngineScene.tsx` (`HeroCanvas` + `HeroFallback`)
- `src/components/three/SkillsScene.tsx` (`SkillsSection`)
- `src/components/three/GeoScene.tsx` (`GeoLab` + `GeofencingLab` 2D fallback)
- `src/components/three/palette.ts`, `textures.ts`, `useCanvasGovernor.ts`, `useLazyMount.ts`, `CanvasErrorBoundary.tsx`, `src/lib/device.ts`

---

## 1. Architecture & Performance Guardrails (Verified Present)

1. **Non-blocking Lazy Loading (`useLazyMount`):** WebGL never renders during SSR and waits until both (a) container is near viewport (`IntersectionObserver`) AND (b) user has interacted or fallback timer (`6000ms` decorative / `2500ms` playground) elapses. Zero competition with LCP or initial input readiness.
2. **Tiered Hardware Scaling (`src/lib/device.ts`):**
   - `supportsWebGL()` probes once and immediately releases its temporary context via `WEBGL_lose_context`.
   - `getPerfTier()` classifies `low` (save-data, `<=2` cores, `<=2 GB` RAM), `mid` (coarse pointer or `<=4` cores / `<=4 GB`), and `high`.
   - `dprFor(tier)` caps DPR at `1`, `1.5`, and `2` respectively. `EngineScene` also uses `<PerformanceMonitor onDecline={() => setDpr([1, 1])} />`.
   - On `low` tier, `HeroCanvas` stays on the static SVG `HeroFallback` without loading Three.js.
3. **Render-Loop Governance (`useCanvasGovernor`):** Switches R3F `frameloop` to `"never"` whenever a canvas leaves the viewport or `document.visibilityState !== "visible"`, and `"demand"` when `prefers-reduced-motion` is active.
4. **In-Place Theme Sync (`useScenePalette`):** Observes `<html data-theme>` via `MutationObserver` and updates Three.js `Color` values without remounting the WebGL canvas.
5. **Error Resilience (`CanvasErrorBoundary`):** Catches Three.js / WebGL context errors and swaps to `HeroFallback` (hero), `null` (skills), or 2D `GeofencingLab` (playground).

---

## 2. Scene-by-Scene Deep Audit & Findings

### A. `EngineScene.tsx` (Hero Engine)
- **Draw Calls / Geometry:** 5 octagonal cylinders + 5 edge segments + spine + pulse sphere + dashed orbit + 6 quadratic wires + 6 octahedron capability nodes + 1 baked `ContactShadows` (`frames={1}`, `resolution={256}`). Low poly count, no post-processing.
- **Disposal:** Geometries (`prism`, `edges`, `node`, `spineGeo`, `pulseGeo`, `orbit.geometry`, `wires[].geometry`) and `wireMat`, `orbitMat` are cleanly disposed on unmount (`lines 126-140`), and `document.body.style.cursor` is reset.
- **Minor Findings:**
  - Inline `<meshStandardMaterial>` / `<meshBasicMaterial>` inside JSX rely on R3F auto-disposal on unmount, which works, though explicit `webglcontextlost` listener + prevention isn't attached on `<Canvas onCreated>` (relies on browser default + `CanvasErrorBoundary`).
  - **Finding 3D-01 (P3):** On `EngineScene` hover tooltip (`lines 396-412`), `hovered` node state sets `document.body.style.cursor = "pointer"` and leaves capability labels unreachable to keyboard-only users (`aria-hidden="true"` on `HeroCanvas` is intentional since `HeroSteps` + `SkillsSection` carry semantic content).

### B. `SkillsScene.tsx` (3D Tech Orbit)
- **Textures (`createLabelTexture`):** 2x canvas supersampling, `anisotropy = 8`, `LinearMipmapLinearFilter`. `Ring` disposes `labels[].texture` and `ringGeo` in `useEffect` cleanup (`lines 57-62`), and `Cluster` disposes `glow` texture (`line 119`).
- **Interaction:** Pointer drag rotates `Cluster` smoothly (`touchAction: "pan-y"` preserves vertical scroll on touch devices).
- **Finding 3D-02 (P3):** `Cluster` creates 24 pill `CanvasTexture`s (~`160x84` each at 2x scale) whenever `dark` flips. Properly disposed on dependency change (`[group.items, fontFamily, dark, groupAccent]`), though rapid theme toggling recreates textures cleanly.
- **Finding 3D-03 (P3):** `SkillsScene` renders `<icosahedronGeometry args={[0.45, 1]} />` inline without `<PerformanceMonitor>` DPR fallback (low risk given minimal geometry).

### C. `GeoScene.tsx` (3D Geofencing Lab)
- **Geometry:** Single `InstancedMesh` for procedural Kanpur city blocks (`mulberry32(7)` deterministic layout: 9×9 grid = 81 cells on low tier, 13×13 on mid/high) tinted dynamically inside vs outside geofence radius.
- **Controls & Precision:** Dragging user pin or radius handle pauses camera zoom damping (`zoomRate = dragging ? 0 : 2.5`) so the ground plane doesn't shift under the pointer.
- **Finding 3D-04 (P2):** `gl.domElement.style.cursor` is set to `"grab"` / `"ew-resize"` / `"grabbing"`, and cleaned up on `pointerup`/`pointercancel`, but NOT explicitly reset in an unmount `useEffect` if the user unmounts mid-hover.
- **Finding 3D-05 (P2):** In `GeoLab.tsx`, if WebGL context is lost *after* mounting, `<Canvas>` does not register a `webglcontextlost` handler to trigger `CanvasErrorBoundary` or fallback; adding `onCreated={({ gl }) => ...}` recovery / fallback or context-loss handling improves resilience.

---

## 3. Summary Verdict
The WebGL architecture is already engineered well above typical portfolio standards (no per-frame React state updates, lazy interaction-gated mount, viewport/tab render governor, instanced city geometry, proper `geometry.dispose()`/`texture.dispose()`). Only minor cursor-cleanup and WebGL context-loss resilience improvements (P2/P3) remain.
