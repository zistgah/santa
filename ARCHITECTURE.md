<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# System Architecture: Zistgah Santa Tracker Globe, Open Toy Factory & Chakra Orrery

## 1. Architectural Principles
Aligned with [ARCHITECT.md](ARCHITECT.md), [CONTRACT.md](CONTRACT.md), and [MRD.md](MRD.md):
1. **Offline-first & zero-API-key by default:** All core views (3D Globe, Offline Globe, Night Globe, 2D Map, To-Scale Chakra Orrery, Workshop, 76 ILM languages) render locally without API keys or automatic external image fetches.
2. **Intention-gated external data:** External Esri World Imagery tiles, illustrative orbital satellites, and Google Translate load ONLY after the user confirms the [Intention Gate](js/intention-gate.js) modal.
3. **Config-driven reuse:** Worlds (`AZ`, `Mah`, `ZB`), delivery state, wave interval, ecosystem messages, and 8-cycle timetable live in [config/santa-config.json](config/santa-config.json), mirroring `zistgah/dome`.
4. **Upstream reuse without fork drift:** Directly reuses `vendor/chakra-core.js` from `project-ilm/chakra` (for ephemeris, stars, and `COAST` polygons) and the `zistgah/dome` Tri-World / geodesic habitat model (`doi:10.5281/zenodo.21449034`).
5. **Zero-PII & child safety:** No accounts, cookies, analytics, or raw email addresses; physical kids' toys restricted to 1.5 V cells only.

## 2. Layered Module Architecture
```mermaid
flowchart TD
    HTML["index.html (Slim Shell + Collapsed UI + Icon Dock)"] --> CFG["config/santa-config.json & config/stops-data.js"]
    HTML --> CHAKRA["vendor/chakra-core.js (window.Chakra: ELEM, helio, STARS, COAST)"]
    CFG --> MAIN["js/main.js (Orchestrator)"]
    UTILS["js/app-config.js (ZistgahUtils)"] --> MAIN
    GATE["js/intention-gate.js (Intention Modal)"] --> MAIN
    CHAKRA --> TEX["js/globe-textures.js (Offline/Night COAST + On-Demand Esri + Mah/ZB)"]
    TEX --> GLOBE["js/worlds-dome.js (3D Globe + 35 Domes + 197 Factories + Mah/ZB + Satellites)"]
    CHAKRA --> ORR["js/orrery-chakra.js (To-Scale 3D/2D Solar System Orrery + Constellations)"]
    MAIN --> GLOBE
    MAIN --> ORR
    MAIN --> MAP2D["js/map-2d.js (Leaflet 2D Adapter)"]
    MAIN --> QW["js/quantum-waves.js (Quantum Tumtum & Praktan Express LCE)"]
    MAIN --> ECO["js/ecosystem-ticker.js (Ecosystem & Contribute Ticker)"]
    MAIN --> WS["js/workshop.js (ILM 76, Comics, Toy Builder, Catcher, Adults' Desk)"]
```

## 3. Coordinate & Projection Contracts
- **3D Globe (`js/worlds-dome.js`):** Equirectangular sphere UV mapping via `latLngToVec3(lat, lng, r)`. Esri `z=2` Web Mercator tiles are reprojected row-by-row to Equirectangular in `js/globe-textures.js` so domes align with continents.
- **Offline & Night Globe (`js/globe-textures.js`):** Draws all 133 Natural Earth polygons from `window.Chakra.COAST` (`lon * 10`, `lat * 10`) onto a `2048×1024` canvas; Night Globe adds radial city lights for all 197 cities in `ZISTGAH_STOPS`.
- **Chakra Orrery (`js/orrery-chakra.js`):** Computes heliocentric `(xh, yh, zh)` in AU via `Chakra.helio(Chakra.ELEM[planet](dayNo))`, Earth via `Chakra.sunLon(dayNo)`, Moon via `Chakra.moonLon(dayNo)`, and celestial sphere stars/constellations via `Chakra.STARS`.
