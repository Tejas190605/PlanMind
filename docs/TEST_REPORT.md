# Phase 2 regression evidence

Acceptance closure: 20 Edge Playwright tests passed, including eight intercepted upload outcomes. 11 Vitest tests passed. TypeScript, ESLint and Vite build passed. Actual WebM playback succeeded in Edge and reported a duration of 67.16 seconds. The build reported 94.81 kB gzip initial JS and 238.10 kB gzip for the deferred 3D chunk.

Release sprint: 12 Playwright tests and 11 unit tests passed after adding floor textures, along with lint and type checking. A touch-emulated guest-to-Studio journey selected Kitchen and measured a nominal 3 m segment at 360, 390, 430 and 768 px. The observed results were 2.99, 2.98, 3.02 and 2.99 m respectively, consistent with touch coordinate rounding. This did not cover the complete mobile workflow matrix.

Phase 3 final run: 11 Vitest tests passed and 12 Playwright tests passed in Edge. Six of the browser tests scan for serious or critical axe violations and passed after the Studio fixes. The functional suite also covers an explicit corrupt-image error and guest link, a 3.00 m / 9.84 ft pointer measurement, parsed SVG export, and print-media visibility.

Ten Vitest tests passed. Four Playwright tests passed in headless Microsoft Edge on Windows with SwiftShader software rendering. The suite verified guest navigation and keyboard selection, actual SVG and WebGL canvas room clicks, reset changing canvas pixels, comparison values, downloaded CSV and JSON contents, and local copy restoration after reload.

The camera test initially failed to locate the select using an exact wrapping-label match. Locating the visible select resolved the test issue. This suite does not verify hardware GPU performance, the live Gemini path, or all camera and material interactions.
