# PlanMind AI V3 — Spatial Intelligence Atelier

**Transform 2D architectural floor-plan drawings into validated `SceneGraph` models, interactive 3D spaces, tactile material palettes, and deterministic spatial screening — with zero login required.**

- **Production URL:** [https://plan-mind.vercel.app](https://plan-mind.vercel.app)
- **Flagship Studio (Guest Demo):** `/studio/courtyard`
- **Public UI/UX Case Study:** `/case-study`

---

## Key Capabilities (V3 Phoenix)

1. **5-Stage Interactive Architectural Hero (`/`)**
   - Transitions a real SceneGraph-backed 3D residence across `01 2D Plan` → `02 Wireframe` → `03 Cutaway` → `04 Furnished 3D` → `05 Spatial Overlay`, with idle auto-orbit, pause toggle, and `prefers-reduced-motion` support.
2. **Flagship 2D/3D Architectural Studio (`/studio/:id`)**
   - Synchronized `2D Plan`, `3D Model`, and `Split` viewports with bidirectional room selection.
   - 6 camera modes (`Isometric`, `Perspective`, `Top`, `Eye-Level`, `Exploded`, `Room focus`), 3 lighting presets (`Morning Daylight`, `Golden Hour`, `Evening Warmth`), cutaway walls, furniture visibility, and fullscreen.
   - Calibrated point-to-point Euclidean measurement (`m` / `ft`), blueprint mode, undo/redo, JSON/CSV/SVG exports, local browser persistence, and A4 printable screening report (`/reports/:id`).
3. **Architectural Project Explorer (`/projects`, `/projects/:id`)**
   - 10 curated architectural archetypes + 25 synthetic scenario demonstrations, plus a separate Geometry Guardian diagnostic sample (`/studio/guardian-diagnostic`).
4. **Material & Interior Design Laboratory (`/materials`)**
   - 12 procedural CanvasTexture materials (oak, walnut, ash, marble, travertine, concrete, terrazzo, ceramic, limestone, plaster, slate, sisal) and 8 curated interior palettes with live 3D comparison and persistence.
5. **Spatial Intelligence (`/intelligence/:id`)**
   - 7 interactive floor-plan overlays (functional zoning, daylight screening, furniture occupancy, room area tiers, adjacency, door-width screening, geometry issues), Recharts area/treemap visualizations, Design DNA, and accessible tabular equivalents.
6. **Design Scenario Lab (`/scenarios`) & Layout Comparison (`/compare`)**
   - 12 interactive architectural scenarios with real original vs. alternative geometry/material pairs and deterministic metric deltas.
7. **AI Floor-Plan Intake (`/analyze`) & Grounded PlanChat**
   - Server-side Gemini image interpretation (`/api/analyze`) → Zod schema validation → Geometry Guardian audit, with explicit error handling and instant precomputed Guest Demos.

---

## Architecture

- **`src/types/sceneGraph.ts`**: Canonical Zod-validated `SceneGraph` schema.
- **`src/geometry/`**: Deterministic Geometry Guardian (`guardian.ts`), wall segmentation (`walls.ts`), and calibrated Euclidean measurement (`measurement.ts`).
- **`src/intelligence/`**: Deterministic area, daylight screening, ventilation, circulation screening, Design DNA (`metrics.ts`), and grounded Q&A (`planChat.ts`).
- **`src/components/Plan3D.tsx` & `Plan2D.tsx`**: React Three Fiber 3D architectural renderer (`frameloop="demand"`) and SVG 2D blueprint/paper renderer.

---

## Verified Engineering & Quality Results

- **Unit & Domain Tests (`npm test`)**: 3 files, 14 tests passing (`measurement.test.ts`, `projects.test.ts`, `core.test.ts`).
- **TypeScript (`npm run typecheck`)**: 0 errors.
- **ESLint (`npm run lint`)**: 0 errors, 0 warnings.
- **Playwright E2E, Accessibility & Mobile (`npx playwright test`)**: 32/32 tests passing (guest flows, mocked upload error boundaries, axe-core WCAG critical/serious checks across 10 routes, V3 hero/Studio/Material Lab/Intelligence/Scenarios/Case Study, and 360px/390px/430px mobile checks).
- **Bundle Optimization (`npm run build`)**: Route-level `React.lazy` splitting + Vite vendor chunking reduced main entry JS from `1,674.21 kB` (`472.94 kB` gzip) to `150.30 kB` (`44.34 kB` gzip) + `react-vendor` (`63.48 kB` gzip), with progressive 3D WebGL activation on mobile.
- **Lighthouse (Local Production `dist/` via SwiftShader, V3.2)**:
  - Landing Desktop: Performance `96`, Accessibility `99`, Best Practices `100`, SEO `100` (`LCP 0.5 s`, `CLS 0.011`, `TBT 150 ms`)
  - Landing Mobile: Performance `96`, Accessibility `99`, Best Practices `100`, SEO `100` (`LCP 1.5 s`, `CLS 0.046`, `TBT 170 ms`)
  - Projects Desktop: Performance `93`, Accessibility `98`, Best Practices `100`, SEO `100` (`LCP 1.5 s`, `CLS 0.079`, `TBT 0 ms`)
  - Case Study Desktop: Performance `85`, Accessibility `100`, Best Practices `100`, SEO `100` (`LCP 1.9 s`, `CLS 0.154`, `TBT 0 ms`)

---

## Honest Limitations

- All spatial metrics (daylight screening, ventilation, accessibility circulation, utilization) are conceptual screening estimates derived from `SceneGraph` geometry — **not** architectural, structural, solar, or building-code certification.
- Editorial photographs in `public/media/` (`atelier-living.jpg`, `material-palette.jpg`) illustrate architectural atmosphere and material moodboards, distinct from SceneGraph-derived 2D/3D renders.
- Live AI upload (`/api/analyze`) requires a server-side `GEMINI_API_KEY`; Guest Demo Mode works without credentials.

---

## Local Development

```bash
npm install
npm run dev
```

Checks:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```
