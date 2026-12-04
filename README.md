# PlanMind AI

Spatial intelligence web application that interprets 2D floor plans into a Zod-validated semantic `SceneGraph`, runs deterministic geometry checks, renders interactive 2D SVG and 3D Three.js models, and computes grounded spatial metrics.

Live demo: [plan-mind.vercel.app](https://plan-mind.vercel.app)

## Key Capabilities

- **Validated SceneGraph Contract (`src/types/sceneGraph.ts`)**: Enforces positive building dimensions, minimum room presence, room bounds, door/window relationships, and furniture placement with Zod before any rendering occurs.
- **Vision AI Boundary (`api/analyze.mjs` + `src/ai/planAnalyzer.ts`)**: Serverless `/api/analyze` function keeps `GEMINI_API_KEY` server-side (`gemini-2.5-flash`). Failed or unconfigured uploads return explicit error states (`missing-key`, `timeout`, `malformed`, `unavailable`) with retry and explicit opt-in Demo Mode controls rather than silently substituting demo geometry.
- **Geometry Guardian (`src/geometry/guardian.ts`)**: Deterministic validator checking duplicate IDs, building-boundary containment, room overlaps, broken door/window room references, wall alignment, and furniture containment.
- **Interactive 2D & 3D Workspace**: Interactive 2D SVG blueprint (`Plan2D`) and Three.js / React Three Fiber extruded 3D viewer (`Plan3D`) synced with selected-room details.
- **Deterministic Spatial Intelligence & Grounded PlanChat (`src/intelligence/`)**: Computes space utilization, window-based daylight estimates, ventilation tier, door-width circulation screening, 6-axis Design DNA, and grounded Q&A restricted to validated scene-graph metrics.

## Architecture Overview

See [docs/TECHNICAL_OVERVIEW.md](docs/TECHNICAL_OVERVIEW.md) and [ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities and system diagrams.

```text
PNG/JPEG Upload -> /api/analyze (Gemini 2.5 Flash) -> Zod sceneGraphSchema
                                                            |
                                  +-------------------------+-------------------------+
                                  v                         v                         v
                          Geometry Guardian         2D SVG & 3D R3F Views      Spatial Metrics & PlanChat
```

## Tech Stack

- **Frontend**: React 19, TypeScript 5.8, Vite 7, Zod, Lucide React
- **3D Rendering**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Serverless API**: Node.js (`api/analyze.mjs` for Vercel) calling Gemini 2.5 Flash
- **Quality & Testing**: Vitest (`src/core.test.ts`), ESLint 9, TypeScript strict checking (`tsc --noEmit`), GitHub Actions CI

## Workspace Screenshots

![PlanMind AI Interactive Spatial Workspace](docs/screenshots/01-overview.png)

| Overview & 2D Hero Card | 2D Floor Plan & Geometry Guardian |
| --- | --- |
| ![Overview](docs/screenshots/01_hero_overview.png) | ![2D Workspace](docs/screenshots/02_workspace_2d.png) |

| Interactive 3D Space View | Design DNA & Grounded PlanChat |
| --- | --- |
| ![3D Workspace](docs/screenshots/03_workspace_3d.png) | ![Insights and PlanChat](docs/screenshots/04_design_dna_and_planchat.png) |

## Local Setup

### Prerequisites
- Node.js 20+ (tested on Node 22)

### Install & Run (Windows PowerShell)

```powershell
git clone https://github.com/Tejas190605/PlanMind.git
cd PlanMind
npm install
npm run dev
```

### Install & Run (macOS / Linux)

```bash
git clone https://github.com/Tejas190605/PlanMind.git
cd PlanMind
npm install
npm run dev
```

Interactive Demo Mode works locally with zero API keys. To enable live AI analysis via `/api/analyze` (for example on Vercel), configure server-side:

```text
VITE_PLAN_ANALYZER_URL=/api/analyze
GEMINI_API_KEY=your_key_here
```

`GEMINI_API_KEY` must remain server-side only; never expose it in any `VITE_*` variable.

## Verification

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```

Verified locally:
- `npm test` (Vitest): **11/11 passed**
- `npm run typecheck` (`tsc --noEmit`): **exit 0**
- `npm run lint` (`eslint .`): **exit 0**
- `npm run build` (`tsc -b && vite build`): **exit 0**

## Honest Scope & Limitations

- Spatial utilization, natural-light scores, ventilation tiers, and accessibility indicators are heuristic screening estimates derived from scene-graph geometry—not architectural, structural, or building-code certification.
- Live image-to-scene extraction requires a server-side `GEMINI_API_KEY`; without it, Demo Mode provides two built-in apartment/home scene graphs while upload requests surface an explicit configuration error.
