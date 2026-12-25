<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Forensic record: v5.0 regressions and v5.1 fixes

Updated: 2026-12-25

## Incident 1 — Orrery `"WebGL or CHAKRA missing"`
- **Symptom:** Clicking the Chakra Orrery icon in v5.0 (`dbb4262`) displayed `"Orrery unavailable (WebGL or CHAKRA missing)"`.
- **Direct evidence:**
  - `vendor/chakra-core.js` line 19 reads: `else root.Chakra = factory();`
  - `js/orrery-chakra.js` (v5.0) read: `var CHAKRA = global.CHAKRA;` -> evaluated to `undefined`, returning `null`.
  - `js/main.js` (v5.0) called `ZistgahChakraOrrery.create(orreryHost)` while `orreryHost.style.display === 'none'`, giving `clientWidth === 0`.
- **Fix (`7119b05`):** Resolved `global.Chakra || global.CHAKRA`, revealed `#santaOrrery` before `create()`, and added `createCanvas2DOrrery()` fallback when WebGL is unavailable.

## Incident 2 — Offline Globe & Night Globe `"API key required"`
- **Symptom:** Switching to Offline Globe (`street`) or Night Globe (`dark`) after enabling satellite tiles rendered tiles marked `"API key required"`.
- **Direct evidence:**
  - `js/worlds-dome.js` (v5.0) fetched `https://a.basemaps.cartocdn.com/rastertiles/voyager/...` and `https://a.basemaps.cartocdn.com/dark_all/...` with `<meta name="referrer" content="no-referrer">`.
- **Fix (`7119b05`):** Removed all `cartocdn.com` URLs (`grep -rn cartocdn .` returns 0 matches) and extracted `js/globe-textures.js` to render both Offline Globe and Night Globe 100% locally from `window.Chakra.COAST` (133 polygons, `lon*10`, `lat*10`).
