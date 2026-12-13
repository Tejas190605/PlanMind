# PlanMind V2 deployment

The checkout is linked to the existing Vercel project `tejas-projects-cd7ea585/plan-mind` (`prj_v9zwzr5dylGVIO7fDZn8ZPsUAvCU`). Vercel reports the Vite preset, repository `Tejas190605/PlanMind`, production branch `main`, and a hidden `GEMINI_API_KEY` in Preview and Production. Both the local link directory and local environment files are ignored by Git.

The production alias https://plan-mind.vercel.app resolves to deployment `dpl_BUMG7NG5Xknp79AJUAX3pdBzi2hr`. Preserve that deployment as the rollback target. Preview and production remain gated by the sprint acceptance checks.

Once those pass, deploy a branch preview in the linked project, verify refreshes on Studio and comparison routes and check the serverless analysis response. Confirm the rollback target again immediately before promotion because production can change independently.
