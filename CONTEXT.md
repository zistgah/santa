<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Project context and handoff

Updated: 2026-12-26

## Current Live State
- **Repository:** `https://github.com/zistgah/santa` (local path `/shared/santa`, Windows `\\wsl.localhost\Ubuntu\shared\santa`), branch `main`.
- **Live URL:** `https://zistgah.org/santa/` (GitHub Pages legacy build from `main` `/`).
- **First Public Archive:** [Zistgah Live Santa Tracker Map & Open Toy Factory | Project ILM 76](https://archive.is/mGcIT)
- **Current Version:** `2026.12.26-v8.0`
- **Initial Canonical Build:** `Zistgah_Santa_Tracker_FINAL_v3.0_index.html` (`164162` bytes, SHA-256 `92f047171b7cd0e235b7317ec0f84fa37b9f69b150fc87da9eb6626be9acce54`).

## Release Progression
1. **`166678b` (v3.0):** Downloaded canonical `Zistgah_Santa_Tracker_FINAL_v3.0_index.html` from Google Drive (`1MzH9sXDbuRvm-j7wkdYEgYPbKK95S0-s`), verified exact byte size (`164162`) and SHA-256, added GPL-3.0 `LICENSE`, `NOTICE`, `README.md`, pushed to `zistgah/santa`, enabled GitHub Pages, verified HTTP 200.
2. **`6aa3c5e` (v3.0 + OTS):** Recorded first archive (`https://archive.is/mGcIT`), generated `SHA256SUMS`, submitted OpenTimestamps proofs (`*.ots`) to 4 calendars.
3. **`9ed1413` (v3.1):** Enabled post-delivery continuous Quantum Tumtum apparition waves (`Wave #1`, `#2`, ...) keeping all 197 Open Toy Factories open globally, plus rotating ecosystem messages and zero-PII contribution invitations.
4. **`5f3e863` (v4.0):** Refactored monolithic `index.html` into modular `config/`, `css/`, and `js/` files; added 3D Three.js Earth Globe with `zistgah/dome` geodesic domes at all 35 stops and Tri-World habitats (`AZ` Earth, `Mah` Moon, `ZB` Mars).
5. **`dbb4262` (v5.0):** Collapsed all open boxes/banners/panels by default; enforced exact 1-line disclaimer (`Disclaimer: Contains AI. Under adult supervision only`); made Globe/Map/Orrery fill the viewport; added floating edge Icon Dock with Intention Gate modal; gated Esri Satellite Earth tiles + illustrative orbital satellites behind explicit user intention; added To-Scale Solar System Orrery reusing `vendor/chakra-core.js` from `project-ilm/chakra`.
6. **`7119b05` (v5.1):** Fixed Orrery `window.Chakra` binding + revealed container before WebGL init + added 2D Canvas Orrery fallback; removed all Carto (`cartocdn.com`) API-key tiles and replaced Offline/Night Globe textures with 100% offline `window.Chakra.COAST` Natural Earth polygons + glowing city lights; extracted reusable `js/globe-textures.js` and `js/intention-gate.js`.
7. **`52f7da5`–`8707ad6` (v6.0–v7.0):** Added 28-file `dedupe`-parity governance/provenance suite, once-only external feed consent, pixel-calibrated IMD Mausam INSAT-3D + NASA GIBS + RainViewer + Open-Meteo AQI/weather, 300 real ADS-B aircraft (`data/live-flights.json` refreshed every 15 min), ray-sphere occluded Mah/ZB labels & tilted orbital planes, localized AZ dome entry to all 76 `project-ilm` sites, and hash-chained `provenance/ledger.jsonl`.
8. **`v8.0` (Current):** Generalized `project-ilm/chakra` Sky View (`#v-sky`: `starsNow`, `CONST_FIGS`, 12 Rāśis, 27 Nakṣatra yogatārās, Rāhu/Ketu nodes, 10-calendar observatory) into a full **3D 1:1 To-Scale Solar System & First-Person User-View Superluminal Craft** (`config/solar-system-data.js` + `js/orrery-chakra.js`) covering 76 selectable worlds (Sun, 8 planets, 5 dwarf planets, 9 asteroids/centaurs, 53 moons) plus 5,000 Main Belt/Trojan asteroids and 1,500 Kuiper Belt bodies, with 64-bit camera-relative precision and user-view flight from `km/s` up to `1,000 c`.

## Verification Command
Run `python3 scripts/verify.py` from `/shared/santa` to verify JSON configs, disclaimer compliance, zero Carto/auto-translate leaks, zero raw email PII, asset integrity, and `SHA256SUMS`.
