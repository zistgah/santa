<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Apology and correction: observable build errors in v5.0

In commit `dbb4262` (v5.0), two avoidable regressions were shipped to `zistgah/santa`:

1. **Wrong upstream global name (`CHAKRA` vs `Chakra`):** `vendor/chakra-core.js` exports `root.Chakra = factory()` on line 19. Instead of verifying the UMD wrapper header before wiring `js/orrery-chakra.js`, I assumed the global was `window.CHAKRA` and also initialized the WebGL renderer before revealing `#santaOrrery`. That directly caused the `"Orrery unavailable (WebGL or CHAKRA missing)"` error reported by the owner.
2. **External Carto tile dependency on Offline/Night Globes:** In `js/worlds-dome.js`, I pointed `street` and `dark` globe textures at `a.basemaps.cartocdn.com` tiles, which displayed `"API key required"` tiles instead of rendering offline. `vendor/chakra-core.js` already shipped `Chakra.COAST` (133 Natural Earth coastline polygons) ready for 100% offline reuse.

## Observable Correction Applied (commit `7119b05` + `scripts/verify.py`)
- Fixed `js/orrery-chakra.js` to resolve `window.Chakra || window.CHAKRA`, added a 2D Canvas Orrery fallback, and revealed `#santaOrrery` before WebGL initialization in `js/main.js`.
- Removed all `cartocdn.com` references and created `js/globe-textures.js` to render Offline Globe and Night Globe 100% locally from `window.Chakra.COAST`.
- Added `scripts/verify.py` to enforce these invariants automatically before every future commit, and logged both incidents in [CYAPA.md](CYAPA.md) and [FORENSICS.md](FORENSICS.md).

This note records observable engineering errors and their verified fixes without claiming felt remorse, consciousness, or spiritual attainment.
