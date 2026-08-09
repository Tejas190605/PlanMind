# Architecture

PlanMind’s scene graph is the single source of truth: building dimensions, rooms, doors, windows, furniture, and semantic metadata are Zod-validated in `src/types/sceneGraph.ts`.

`PlanAnalyzer` is the boundary for vision AI. It sends a validated upload only to a same-origin serverless endpoint, where `GEMINI_API_KEY` stays server-side. It retries once, Zod-validates returned JSON, distinguishes unavailable, timeout, and malformed states, and falls back safely. The browser client does not permit AI to directly create Three.js geometry.

`geometry/guardian.ts` is deterministic and validates containment, overlap, duplicate identifiers, openings, and relationships. `intelligence/metrics.ts` contains pure formulas for areas, utilization, opening-based natural-light estimates, ventilation classification, accessibility screening, and Design DNA. Both 2D SVG and React Three Fiber views render only the validated graph.

PlanChat uses the current graph plus calculated values. It has direct deterministic handlers for supported questions and explicitly avoids generating unknown measurements. A production LLM expansion should receive this same validated context and be instructed to answer only from it.
