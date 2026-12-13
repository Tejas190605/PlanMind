# Phase 2 regression evidence

Ten Vitest tests passed. Four Playwright tests passed in headless Microsoft Edge on Windows with SwiftShader software rendering. The suite verified guest navigation and keyboard selection, actual SVG and WebGL canvas room clicks, reset changing canvas pixels, comparison values, downloaded CSV and JSON contents, and local copy restoration after reload.

The camera test initially failed to locate the select using an exact wrapping-label match. Locating the visible select resolved the test issue. This suite does not verify hardware GPU performance, the live Gemini path, or all camera and material interactions.
