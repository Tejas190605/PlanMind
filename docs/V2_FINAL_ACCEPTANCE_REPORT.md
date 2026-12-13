# V2 acceptance checkpoint

The redesign is in progress. The five-star and release gates are open. Phase 2 adds procedural furniture, camera presets and reset, a cutaway toggle, project comparison, versioned local saves, and JSON/CSV downloads.

Release sprint evidence:

| Gate | Status | Evidence |
| --- | --- | --- |
| Existing Vercel project link | VERIFIED | Project and previous deployment are recorded in [deployment notes](DEPLOYMENT.md). |
| Creative concepts | IMPLEMENTED BUT PARTIALLY VERIFIED | Three [desktop composition studies](V2_CREATIVE_CONCEPTS.md). |
| Materials | IMPLEMENTED BUT PARTIALLY VERIFIED | Original procedural textures and [two-room WebGL capture](screenshots/phase3/material-two-rooms.png). Independent reset and reload pixel verification remains open. No external material assets. |
| Lighthouse | IMPLEMENTED BUT PARTIALLY VERIFIED | [Performance report](PERFORMANCE_REPORT.md) records first desktop landing result. |
| Visual review, upload failure matrix, mobile interaction matrix, manual accessibility, case study, and video | DEFERRED WITH JUSTIFICATION | Existing regression evidence is available, but the complete sprint matrix and portfolio artifacts were not finished. |
| Preview and production | DEFERRED WITH JUSTIFICATION | The brief requires mandatory local gates before either deployment. |

Phase 3 adds SVG-coordinate measurements, per-room finish data, print layout, downloadable SVG, and local image decoding. The measurement browser test reported 3.00 m and 9.84 ft and parsed the SVG. [Report preview](screenshots/phase3/report.png) and [browser-generated sample PDF](screenshots/phase3/screening-report.pdf) are available. Material swatches are flat colors. Rendered multi-room material verification, the full mobile interaction review, concept prototypes, case study completion, Lighthouse, and the walkthrough remain open.

Four browser journeys passed, including actual 3D-to-2D selection, persistence across reload, and parsing downloaded data. See [test evidence](TEST_REPORT.md) and [second-pass captures and findings](V2_SECOND_PASS_VISUAL_AUDIT.md).

| Area | Status |
| --- | --- |
| Baseline visual capture | Captured locally and on production at five widths |
| Landing and project gallery | Implemented with original geometry illustrations and search |
| 2D and 3D Studio | Implemented, with partial browser verification |
| Geometry, metrics and PlanChat | Existing deterministic modules retained |
| AI intake | Implemented, live Gemini flow unverified |
| Case study | Initial route, portfolio evidence incomplete |
| Comparison, local copy creation and restoration, JSON/CSV export | Implemented and verified in Playwright |
| Creative concepts, printable report, image export and walkthrough | Pending |
| Lighthouse, axe and production release | Pending |

See the [execution checkpoint](PLANMIND_V2_EXECUTION_PLAN.md) for the next implementation tasks.
