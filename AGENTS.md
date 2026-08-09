# PlanMind AI agent notes

Purpose: validated spatial intelligence from 2D floor-plan images.

- `src/types/sceneGraph.ts` is the canonical model; do not duplicate plan state.
- AI may interpret image semantics only. Geometry, scoring, collisions, and Three.js dimensions stay deterministic.
- Commands: `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
- Demo Mode must work without environment variables. Never commit `.env`.
- Keep metrics labeled as estimates/screening, never certification.
