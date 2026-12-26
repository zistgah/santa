# Zistgah Santa Tracker Globe & Open Toy Factory

Live global **3D Satellite Earth Globe** with **`zistgah/dome`** geodesic habitats at every stop (35 meridians, 197 Open Toy Factories), **Mah (`Zistgah-e-Mahtab`, Moon)**, and **ZB (`Zistgah-e-Bahram`, Mars)** (Project ILM 76).

- **Current version:** `2026.12.26-v8.0` (**CHAKRA 3D To-Scale Solar System Sky View & Superluminal User-View Craft**: generalizes `project-ilm/chakra` `#v-sky` into 1:1 physical AU 3D space across **76 selectable worlds** — Sun, 8 planets, 5 dwarf planets, 9 asteroids/centaurs, and 53 moons — plus 5,000 Main Belt & Trojan asteroids, 1,500 Kuiper Belt bodies, precessed `Chakra.STARS`, 27 Nakṣatra yogatārās, 12 Rāśis, Rāhu/Ketu nodes, 10-calendar observatory, and first-person user-view flight from `km/s` up to `1,000 c`; alongside 3D Globe AZ/Mah/ZB, 300 real ADS-B aircraft, NASA GIBS + IMD + Open-Meteo, localized AZ domes → 76 `project-ilm` sites, and hash-chained `provenance/ledger.jsonl`)
- **Initial canonical build:** `Zistgah_Santa_Tracker_FINAL_v3.0_index.html` (`164162` bytes, SHA-256 `92f047171b7cd0e235b7317ec0f84fa37b9f69b150fc87da9eb6626be9acce54`)
- **Live URL:** https://zistgah.org/santa/
- **First archive:** [Zistgah Live Santa Tracker Map & Open Toy Factory | Project ILM 76](https://archive.is/mGcIT)
- **Dome library:** [zistgah/dome](https://github.com/zistgah/dome) (`doi:10.5281/zenodo.21449034`)

## Tri-World Architecture

| World | Short | Pin | Gravity | Arrival Embodiment |
| --- | --- | --- | --- | --- |
| Asli Zistgah (Earth) | `AZ` | 35 Meridian Domes, 197 Open Toy Factories | `1.0 g` | habitat |
| Zistgah-e-Mahtab (Moon) | `Mah` | OASIS | `0.165 g` | lander |
| Zistgah-e-Bahram (Mars) | `ZB` | Mangal Kamna | `0.38 g` | quadrotor |

## Reusable Repository Structure

- `index.html` - semantic shell and module loader
- `config/santa-config.json` - data-driven configuration (worlds, delivery state, ecosystem messages, 8-cycle timetable)
- `config/stops-data.js` - `ZISTGAH_STOPS` (35 meridians, 197 cities) and `ZISTGAH_ILM76` (76 languages)
- `css/styles.css` - organized styles (globe, tri-world pins, HUD, ticker, workshop, mobile)
- `js/app-config.js` - reusable `ZistgahUtils` (config loader, escaping, toast, clipboard, clock)
- `vendor/chakra-core.js` - reused offline ephemeris, stars, and coastlines (`Chakra.COAST`) from [project-ilm/chakra](https://github.com/project-ilm/chakra) (GPL-3.0-or-later)
- `js/intention-gate.js` - reusable Intention & Disclaimer confirmation modal controller
- `js/globe-textures.js` - reusable offline/night Earth (`Chakra.COAST`), Mah/ZB planets, and on-demand Esri Satellite tile reprojection
- `config/solar-system-data.js` - 1:1 physical catalog of 76 selectable Solar System worlds (Sun, 8 planets, 5 dwarf planets, 9 asteroids/centaurs, 53 moons) and CHAKRA `CONST_FIGS`
- `js/orrery-chakra.js` - reusable CHAKRA 3D To-Scale Solar System Sky View & First-Person User-View Craft (`0` to `1,000 c`, 64-bit camera-relative AU + `logarithmicDepthBuffer`, 6,500 Main Belt/Trojan/Kuiper bodies, plus 2D Canvas fallback) powered by `window.Chakra`
- `js/worlds-dome.js` - reusable Three.js 3D Globe + `createZistgahDome` + Mah/ZB + on-demand Satellite Data & orbital satellites
- `js/map-2d.js` - reusable Leaflet 2D map adapter (Satellite Earth default, domes at every stop)
- `js/quantum-waves.js` - reusable Quantum Tumtum superposition & Praktan Express LCE engine
- `js/ecosystem-ticker.js` - reusable rotating ecosystem messages & contribution invitation ticker
- `js/workshop.js` - Route list, ILM 76 matrix, Kid Comics, Toy Builder, Habitat Parcel Catcher, Adults' Desk (zero-PII)
- `js/main.js` - thin orchestrator wiring all modules

## Provenance & OpenTimestamps

Checksums for all published source files are recorded in [SHA256SUMS](SHA256SUMS), with OpenTimestamps proofs (`.ots`) stored alongside them.

## Copyright and License

- **Portal code:** Licensed under **GPL-3.0-only** (`SPDX-License-Identifier: GPL-3.0-only`). See [LICENSE](LICENSE).
- **Story, text, poster artwork, and marks:** (c) 2026 Abhishek Choudhary, AyeAI. All rights reserved.
- **Community contributions:** CC BY-SA 4.0 as stated on each item.

## Third-Party Attributions

- Three.js r128 (MIT)
- Leaflet (BSD-2-Clause)
- Natural Earth (public domain)
- `world-atlas` and `topojson-client` (ISC)
- Esri World Imagery (Esri attribution when satellite layer selected)
- Google Translate (Google terms)

See [NOTICE](NOTICE) for full copyright and attribution details.
