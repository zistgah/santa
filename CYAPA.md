<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# CYAPA — Corrective Actions and Provenance Audit

Factual log of observable assistant and build errors caught during `zistgah/santa` development, with root causes and verified remedies.

## Incidents
| ID | Failure | Root Cause | Correction & Evidence | State |
|---|---|---|---|---|
| CYA-001 | Clicking Chakra Orrery in v5.0 showed `"Orrery unavailable (WebGL or CHAKRA missing)"`. | `vendor/chakra-core.js` exports `window.Chakra` (not `window.CHAKRA`), and `#santaOrrery` was initialized while `display:none` (`0×0` dimensions). | Updated `js/orrery-chakra.js` to resolve `window.Chakra \|\| window.CHAKRA`, added a 2D Canvas fallback, and updated `js/main.js` to reveal `#santaOrrery` before creating the renderer (`7119b05`). | Fixed |
| CYA-002 | Offline Globe (`street`) and Night Globe (`dark`) rendered "API key required" tiles after enabling satellite tiles. | `js/worlds-dome.js` fetched `a.basemaps.cartocdn.com` tiles for `street` and `dark`, which return API-key-required images under `no-referrer`. | Removed all Carto URLs (`0` references remain) and built `js/globe-textures.js` to render Offline and Night Globes 100% locally from `window.Chakra.COAST` Natural Earth polygons + glowing city lights (`7119b05`). | Fixed |
| CYA-003 | Earlier v3.0–v4.0 builds auto-loaded Google Translate and Esri imagery on page load without confirming user intention. | Legacy script tags and eager tile loader ran unconditionally on boot. | Added `js/intention-gate.js` modal; both Esri Satellite Earth (+ orbital satellites) and Google Translate now load ONLY after explicit user confirmation (`dbb4262`, `7119b05`). | Fixed |
| CYA-004 | Automated JS syntax verification (`node --check`) was skipped in WSL because `node` was not installed, allowing the `window.CHAKRA` global name typo to ship in v5.0. | Relied on brace-count checks without verifying the exact UMD export name in `vendor/chakra-core.js`. | Added `scripts/verify.py` checking UMD export alignment (`window.Chakra`), zero Carto refs, zero auto-translate leaks, exact disclaimer text, and JSON/asset integrity. | Fixed |
