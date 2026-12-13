# PlanMind AI

## Project summary

PlanMind AI is a portfolio-ready spatial intelligence app that interprets a 2D floor plan into a validated semantic scene graph, then renders it in 2D and 3D while providing deterministic planning insights and grounded answers.

## Key features

- PNG/JPEG upload with safe Gemini-backed analysis and Demo Mode fallback
- Two interactive demo plans that work without any API configuration
- Zod-validated semantic scene graph, Geometry Guardian, 2D SVG, and React Three Fiber 3D rendering
- Deterministic space utilization, natural-light estimate, ventilation potential, accessibility screening, and Design DNA
- Grounded PlanChat for room counts, areas, windows, light estimates, and unused space

## Architecture

```text
Vision AI → Semantic Scene Graph → Geometry Guardian → 2D / 3D → Spatial Intelligence → PlanChat
```

The browser posts an image to `/api/analyze`; the serverless function alone accesses Gemini with `GEMINI_API_KEY`. AI returns semantics, while geometry, validation, rendering dimensions, and scores remain deterministic.

## Tech stack

React, TypeScript, Vite, Zod, React Three Fiber, Drei, Three.js, Vitest, ESLint, and Vercel serverless functions.

## Local setup

```bash
npm install
npm run dev
```

Demo Mode always works without an API key. To enable real analysis in a Vercel deployment, configure these variables:

```text
VITE_PLAN_ANALYZER_URL=/api/analyze
GEMINI_API_KEY=your_key_here
```

`GEMINI_API_KEY` is server-side only. Never use `VITE_GEMINI_API_KEY` or place a Gemini key in a client-side Vite variable.

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Configure `GEMINI_API_KEY` as a server-side environment variable.
4. Optionally set `VITE_PLAN_ANALYZER_URL=/api/analyze` (this is the default).
5. Deploy.
6. Test Demo Mode, then test an image upload.

Vercel serves the Vite frontend and the included `api/analyze.mjs` function. Demo Mode works without Gemini; real AI analysis requires the server-side key.

## Testing

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Limitations

PlanMind provides approximate spatial insights for visualization and planning. It is not a substitute for professional architectural, structural, engineering, or accessibility advice. It intentionally excludes CAD/BIM, authentication, cloud storage, exact dimensions, and compliance certification.

## Screenshots

Watch the [recorded product walkthrough](public/media/planmind-walkthrough.webm).

Studio includes point-to-point measurements in meters or feet, room-specific finish colors, SVG plan downloads, and an A4 print layout. See the [measurement capture](docs/screenshots/phase3/measurement.png) and [sample screening report](docs/screenshots/phase3/screening-report.pdf).

The V2 feature branch contains [baseline captures](docs/screenshots/before) and [local redesign captures](docs/screenshots/after). The [acceptance checkpoint](docs/V2_FINAL_ACCEPTANCE_REPORT.md) records which workflows have been verified. V2 has not been deployed.
