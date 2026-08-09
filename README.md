# PlanMind AI

PlanMind AI is a spatial-intelligence MVP that turns a floor plan into a validated semantic scene graph, interactive views, deterministic design metrics, and grounded answers.

## Features

- PNG/JPEG upload with file validation and resilient AI fallback
- Two polished built-in demo plans, usable without credentials
- Central Zod-validated scene graph for rooms, openings, and furniture
- Interactive SVG plan and procedural React Three Fiber 3D view
- Geometry Guardian containment, overlap, relationship, and opening checks
- Utilization, natural-light estimate, ventilation potential, accessibility screening, and Design DNA
- Grounded PlanChat for deterministic questions about the current plan

## Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` for local fallback settings. For real Gemini analysis, deploy the included `api/analyze.mjs` as a Vercel serverless function and configure `GEMINI_API_KEY` in the host environment; it is never placed in the client bundle.

```text
VITE_PLAN_ANALYZER_URL=/api/analyze
GEMINI_API_KEY=your_server_only_key
```

Demo Mode is always available and needs no API key. Run checks with `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.

## Architecture

AI perception is isolated in `src/ai`; its output must pass the central schema. `src/types/sceneGraph.ts` is the only shared plan model. Rendering, geometry checks, intelligence modules, and chat all consume that model. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Deployment and limits

Build with `npm run build` and deploy the `dist` folder to any static Vite host. This MVP intentionally excludes CAD/BIM, certification, accounts, persistent cloud storage, and exact architectural dimensions. Natural light and accessibility are design estimates, not professional certification.

## Screenshots

Run locally and capture the landing/workspace views; this repository keeps screenshots out of source control.
