# PlanMind AI — Technical Overview

## Architecture

PlanMind separates probabilistic vision perception from deterministic geometry validation and spatial metrics using a strict Zod-validated `SceneGraph` contract (`src/types/sceneGraph.ts`).

```mermaid
flowchart LR
    Upload["PNG / JPEG Upload<br/>(<= 10 MB)"] --> Analyzer["src/ai/planAnalyzer.ts<br/>analyzePlan()"]
    Analyzer -->|"POST /api/analyze"| Serverless["api/analyze.mjs<br/>Gemini 2.5 Flash (Server-Side Key)"]
    Serverless -->|"200 JSON"| Schema["Zod sceneGraphSchema.parse()<br/>(rooms >= 1, positive bounds)"]
    Serverless -->|"4xx / 5xx / Timeout"| ErrState["Explicit UploadError Alert<br/>(Retry or Opt-in Demo Mode)"]
    Demo["Built-in Demos<br/>(modernApartment, compactHome)"] --> State["Active SceneGraph State"]
    Schema -->|"Valid Scene"| State
    State --> Guardian["src/geometry/guardian.ts<br/>validateScene()"]
    State --> Metrics["src/intelligence/metrics.ts<br/>metrics() + dna() + lightScore()"]
    State --> Chat["src/intelligence/planChat.ts<br/>answerPlanQuestion()"]
    State --> Render2D["src/components/Plan2D.tsx<br/>SVG Blueprint"]
    State --> Render3D["src/components/Plan3D.tsx<br/>React Three Fiber"]
```

## Module Responsibilities

- **`api/analyze.mjs`**: Serverless Vercel endpoint holding `GEMINI_API_KEY` exclusively server-side. Validates image MIME type (`image/png`, `image/jpeg`) and base64 payload bounds, invokes Gemini `gemini-2.5-flash` with JSON output mode, retries once on transient HTTP 408/429/5xx responses, and returns structured error codes (`MISSING_API_KEY`, `INVALID_AI_RESPONSE`, `ANALYSIS_TIMEOUT`, `RATE_LIMITED`, `AI_UNAVAILABLE`).
- **`src/ai/planAnalyzer.ts`**: Client boundary that converts uploads into base64 JSON, validates responses through `sceneGraphSchema`, and returns a discriminated union (`status: 'success' | 'error'`) so failed uploads surface an explicit error notice instead of silently replacing user state with demo geometry.
- **`src/geometry/guardian.ts`**: Deterministic rule engine checking duplicate IDs, room containment inside building bounds, room-to-room bounding-box overlaps, door/window room reference integrity and wall proximity, and furniture containment inside parent rooms (`score = max(0, 100 - 25*errors - 6*warnings)`).
- **`src/intelligence/metrics.ts` & `src/intelligence/planChat.ts`**: Pure deterministic calculators for room areas, furniture density utilization, window-based daylight estimation, ventilation classification, door-width circulation screening, 6-axis Design DNA scores, and grounded Q&A restricted to validated scene-graph facts.
