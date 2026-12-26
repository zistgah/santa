<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Handoff for the next agent

Updated: 2026-12-26

## Immediate State (Start Here)
- **Workspace:** `/shared/santa` (Windows: `\\wsl.localhost\Ubuntu\shared\santa`), branch `main`.
- **GitHub Remote:** `https://github.com/zistgah/santa` (GitHub Pages live at `https://zistgah.org/santa/`).
- **Verification Gate:** `python3 scripts/verify.py` (stdlib-only Python 3; no Node.js required in WSL).
- **OpenTimestamps CLI:** `/home/ac/.local/bin/ots` inside WSL Ubuntu (`ots stamp <files>`, later `ots upgrade *.ots`).
- **GitHub CLI:** `gh` authenticated inside WSL Ubuntu (`wsl -d Ubuntu gh auth status`).

## Module Map (Load Order in `index.html`)
1. `vendor/chakra-core.js` — Upstream `project-ilm/chakra` v1.4.1 (exports `window.Chakra`: `ELEM`, `helio`, `sunLon`, `moonLon`, `STARS`, `COAST`).
2. `config/stops-data.js` — Exports `window.ZISTGAH_STOPS` (35 UTC meridians, 197 cities) and `window.ZISTGAH_ILM76` (76 languages).
3. `config/santa-config.json` — Data-driven portal config (`worlds`, `delivery_completed`, `auto_load_satellite: false`, `ecosystem_messages`, `cycles`). Embedded copy also lives in `index.html` as fallback for `file://` opens.
4. `js/app-config.js` — `window.ZistgahUtils` (config loader, `escHtml`, `showToast`, `copySafe`, `getEffectiveNowMs`).
5. `js/intention-gate.js` — `window.ZistgahIntentionGate` (reusable modal taking explicit user intention + disclaimer before opening bars or loading external assets).
6. `js/globe-textures.js` — `window.ZistgahGlobeTextures` (100% offline `Chakra.COAST` Earth textures for Offline & Night Globes; on-demand Esri World Imagery reprojection; procedural Mah Moon & ZB Mars textures).
7. `js/worlds-dome.js` — `window.ZistgahWorldsGlobe` (Three.js r128 3D Globe, `createZistgahDome` at all 35 stops, 197 Open Toy Factories, Mah & ZB worlds, on-demand orbital satellites & real ADS-B aircraft).
8. `config/solar-system-data.js` — `window.ZistgahSolarCatalog` (76 selectable 1:1 to-scale Solar System bodies: Sun, 8 planets, 5 dwarf planets, 9 asteroids/centaurs, 53 moons, plus `CONST_FIGS` and craft speed presets).
9. `js/orrery-chakra.js` — `window.ZistgahChakraOrrery` (CHAKRA 3D To-Scale Solar System Sky View & First-Person User-View Superluminal Craft `0..1000 c` with 64-bit camera-relative origin shifting, dynamic near-plane `logarithmicDepthBuffer`, 5,000 Main Belt + Trojan asteroids, 1,500 Kuiper Belt bodies, `Chakra.STARS` + 27 Nakṣatras + 12 Rāśis + Rāhu/Ketu + 10-calendar observatory, plus 2D Canvas fallback).
9. `js/map-2d.js` — `window.ZistgahMap2D` (Leaflet 2D map adapter with domes at every stop and on-demand Satellite layer).
10. `js/quantum-waves.js` — `window.ZistgahQuantumWaves` (Quantum Tumtum superposition & Praktan Express LCE wagon bar).
11. `js/ecosystem-ticker.js` — `window.ZistgahEcosystemTicker` (rotating zero-PII ecosystem messages & contribution invitations).
12. `js/workshop.js` — `window.ZistgahWorkshop` (Route list, ILM 76 search, Kid Comics, Toy Builder, Habitat Parcel Catcher, Zero-PII Adults' Desk).
13. `js/main.js` — Thin orchestrator wiring icon dock, view switcher (`globe` / `map2d` / `orrery`), wave loop, and all modules.

## Known Invariants & Pitfalls (Do Not Regress)
- `vendor/chakra-core.js` exports **`window.Chakra`**, NOT `window.CHAKRA`.
- Never fetch external Esri tiles or Google Translate on initial page load; gate both behind `ZistgahIntentionGate`.
- Never use Carto (`cartocdn.com`) tiles — they show "API key required" under `no-referrer`.
- Keep `#sidePanel` and all `.icon-popover` elements collapsed on initial load.
- Keep `config/santa-config.json` and the embedded `<script id="zistgah-config">` in `index.html` in sync when editing config keys.

## Ready-to-Paste Pickup Prompts
1. **Upgrade OTS proofs:** *"Run `ots upgrade *.ots` in `/shared/santa`, verify with `ots verify`, update `PROOFS.md`, and commit."*
2. **Cycle 2 (Romenagri round-trip):** *"Add Cycle 2 Romenagri name-your-toy round-trip widget as a reusable module `js/cycle2-romenagri.js`, wire it into `config/santa-config.json` and `index.html`, verify with `python3 scripts/verify.py`, update `SHA256SUMS` and `.ots` proofs."*
3. **Browser E2E check:** *"Serve `/shared/santa` locally and inspect the 3D Globe, Satellite Data intention gate, Mah/ZB focus, and To-Scale Chakra Orrery in a browser, logging any console errors in `CYAPA.md`."*
