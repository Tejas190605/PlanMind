# Architecture

PlanMind’s scene graph is the single source of truth: building dimensions, rooms, doors, windows, furniture, and semantic metadata are Zod-validated in `src/types/sceneGraph.ts`.

`PlanAnalyzer` is the boundary for vision AI. Its Gemini integration is deliberately isolated, retry/fallback-safe, and must return structured data rather than prose. The browser client does not permit AI to directly create Three.js geometry.

`geometry/guardian.ts` is deterministic and validates containment, overlap, duplicate identifiers, openings, and relationships. `intelligence/metrics.ts` contains pure formulas for areas, utilization, opening-based natural-light estimates, ventilation classification, accessibility screening, and Design DNA. Both 2D SVG and React Three Fiber views render only the validated graph.

PlanChat uses the current graph plus calculated values. It has direct deterministic handlers for supported questions and explicitly avoids generating unknown measurements. A production LLM expansion should receive this same validated context and be instructed to answer only from it.
