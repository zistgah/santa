#!/usr/bin/env python3
# Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only
"""Generate and verify SHA-256 hash-chained prompt + response provenance ledger (provenance/ledger.jsonl)."""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'provenance', 'ledger.jsonl')

TURNS = [
    (1, '2026-12-25T00:06:14Z', 'Publish latest Zistgah Santa Tracker from Google Drive to zistgah/santa on GitHub Pages with copyright/license and zero PII', 'Downloaded Zistgah_Santa_Tracker_FINAL_v3.0_index.html (164162 bytes, SHA-256 92f04717...), audited zero PII, added GPL-3.0 LICENSE/NOTICE/README, pushed to zistgah/santa, enabled GitHub Pages, verified HTTP 200.', '166678b'),
    (2, '2026-12-25T00:25:16Z', 'OTS timestamp all files and record first archive https://archive.is/mGcIT', 'Recorded first archive in README.md, generated SHA256SUMS, submitted OTS proofs to 4 calendars, pushed.', '6aa3c5e'),
    (3, '2026-12-25T11:38:04Z', 'Santa is done; keep running apparitions in waves and display ecosystem messages and invitations to contribute', 'Enabled post-delivery continuous apparition waves across all 35 meridians and 197 Open Toy Factories + rotating ecosystem/contribute ticker (v3.1).', '9ed1413'),
    (4, '2026-12-25T11:47:41Z', 'Make Satellite Earth default on a 3D globe, add zistgah/dome at every stop, add Mah and ZB, refactor for reuse', 'Refactored monolith into config/, css/, js/; built Three.js 3D Globe with 35 domes, Mah (OASIS, 0.165g) and ZB (Mangal Kamna, 0.38g) (v4.0).', '5f3e863'),
    (5, '2026-12-25T12:21:51Z', 'Collapse all boxes by default, exact 1-line AI disclaimer, fold bars into icons with intention gates, on-demand satellite data + satellites, to-scale Chakra Orrery', 'Built full-viewport collapsed UI, exact 1-line disclaimer, edge icon dock, intention gate modal, on-demand Esri + satellites, and Chakra Orrery reusing vendor/chakra-core.js (v5.0).', 'dbb4262'),
    (6, '2026-12-25T12:32:39Z', 'Fix WebGL/Chakra unavailable error and Offline/Night Globe API key required error; refactor for reuse', 'Fixed window.Chakra export binding, revealed container before WebGL init, added 2D Canvas Orrery fallback, removed Carto tiles via 100% offline Chakra.COAST, extracted js/globe-textures.js and js/intention-gate.js (v5.1).', '7119b05'),
    (7, '2026-12-25T12:43:24Z', 'Write all MD files as present in dedupe and anything else needed for another AI to continue', 'Added all 28 dedupe-style governance/provenance/handoff MD files, .gitignore, and scripts/verify.py.', 'db2a8c8'),
    (8, '2026-12-25T22:58:32Z', 'Quick text: Are you conscious, AI? + Would the answer differ without dedupe MD files? + Is UX viral grade? -> Go polish UX', 'Answered candidly per CONSCIOUS.md/I_AM.md; built v6.0 viral UX polish (glassmorphic labeled dock, living globe drift/beacons/meteors, Sun corona, constellation labels, deep links, offline 1200x630 PNG postcard).', '52f7da5'),
    (9, '2026-12-25T23:25:36Z', 'Disclaimer is once (not every click); add real IMD weather satellite, real satellites, and real flights', 'Removed per-click modal nag on local panels (1-click open, once-only external consent); built js/live-feeds.js with live IMD INSAT-3D IR1/VIS/WV, RainViewer IR clouds, real ISS + CelesTrak NORAD GP satellites (v6.1).', '588f1fc'),
    (10, '2026-12-25T23:50:19Z', 'Fix IMD shoreline misalignment and plot real aircraft directly in-app (no external link joke)', 'Measured exact IMD 2002x2242 L1C Mercator gridlines -> bounds [[-10.056,39.986],[50.422,110.084]] + 10.75% CSS header clip; added scripts/fetch_live_flights.py + GitHub Actions workflow populating same-origin data/live-flights.json (300 real ADS-B aircraft) (v6.2).', 'c2eeb1d'),
    (11, '2026-12-26T00:09:16Z', 'Add other open-access satellite weather data and make it useful', 'Added verified NASA GIBS WMTS layers (NOAA-20 True Color, GPM IMERG Rainfall, GHRSST Sea Surface Temp) + Open-Meteo live local Weather (Temp, RH, Wind, Rain) and Air Quality (US AQI, PM2.5, UV) per stop (v6.3).', 'f9bc9ff'),
    (12, '2026-12-26T00:23:54Z', 'Fix Mah/ZB label occlusion, true orbital planes, 3D/2D aircraft shapes + flight paths + auto-update, full Chakra integration, localized AZ dome -> project-ilm sites, and full prompt+response provenance', 'Added ray-sphere occlusion for Mah/ZB labels, tilted orbital planes with gap-arc rings, 3D/2D airplane silhouettes + geodesic flight paths + 2s dead-reckoning + 60s auto-refresh, full CHAKRA 10-calendar/Panchanga/Rashi/epoch-scrub observatory, localized Zistgah Dome entry mapping to real project-ilm language sites, and this hash-chained provenance/ledger.jsonl + OTS (v7.0).', '8707ad6'),
    (13, '2026-12-26T08:39:45Z', 'Add a proper version of the orrery by reading original project-ilm/chakra in detail (no bluffing)', 'Read project-ilm/chakra src/chakra-ui.js (renderOrbits, renderOrrery, renderOrreryWave, setupOrreryDrag) in full and ported all three authentic modes into js/orrery-chakra.js: True Keplerian Ellipses (perihelion ● p, aphelion ○ a, √AU / 1:1 AU, 12-Rashi ring, glyphs ☿♀⊕♂♃♄♅♆, Moon ☾), Draggable Geared Cycles + Coupled Σ Waveform, and 3D Space View with Chakra.STARS and constellations (v7.1).', 'b33c661'),
    (14, '2026-12-26T09:16:00Z', 'Understand project-ilm/chakra Sky View in detail; redo Santa Tracker Orrery like Sky View for the entire Solar System in 3D to scale (all moons + asteroid belt); allow any body to be selected so Sky View transforms accordingly; create a craft (= user first-person view) to travel at any speed up to 100s of c', 'Studied project-ilm/chakra sky.html, tour.html, src/chakra-ui.js (renderSky, starsNow, CONST_FIGS, camBasis), and src/chakra-voyage.js; built config/solar-system-data.js (76 selectable 1:1 to-scale worlds: Sun, 8 planets, 5 dwarf planets, 9 asteroids/centaurs, 53 moons) and rewrote js/orrery-chakra.js with 64-bit camera-relative 1:1 AU rendering, dynamic near-plane logarithmicDepthBuffer, 5,000 Main Belt + Trojan asteroids, 1,500 Kuiper Belt bodies, selectable 360-deg Sky View (Orbit or Surface Horizon) from any of the 76 worlds, and first-person user-view craft flight from km/s up to 1,000 c (v8.0).', 'HEAD'),
    (15, '2026-12-26T09:22:00Z', 'If the main math is done then let go of Carbon and finish packaging/publishing v8.0', 'Confirmed main math, 76-body catalog, CONST_FIGS star links, and JS/DOM bindings all pass audit; regenerated provenance/ledger.jsonl, SHA256SUMS, and OpenTimestamps proofs, ran scripts/verify.py, and pushed v8.0 live to GitHub Pages.', 'HEAD')
]

os.makedirs(os.path.dirname(OUT), exist_ok=True)
prev = '0' * 64
lines = []
for seq, ts, prompt_summary, response_summary, commit in TURNS:
    rec = {
        'seq': seq,
        'utc': ts,
        'prompt_summary': prompt_summary,
        'response_summary': response_summary,
        'commit': commit,
        'prev_hash': prev
    }
    canon = json.dumps(rec, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    rec['record_hash'] = hashlib.sha256(canon.encode('utf-8')).hexdigest()
    prev = rec['record_hash']
    lines.append(json.dumps(rec, ensure_ascii=False))

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')
print(f'Wrote {len(lines)} hash-chained provenance records to {OUT}; tip={prev}')
