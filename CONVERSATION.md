<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Conversation record

Updated: 2026-12-25

## Scope
The chronological register of the human owner's prompts is [INTENTIONS.md](INTENTIONS.md). This file summarizes the engineering decisions and milestones across this session so any subsequent agent has full continuity.

## Milestones & Decisions
1. **v3.0 Initial Publish (`166678b`):** Located canonical `Zistgah_Santa_Tracker_FINAL_v3.0_index.html` (`1MzH9sXDbuRvm-j7wkdYEgYPbKK95S0-s`) and `SANTA_TRACKER_GO_LIVE_CASSETTE_FINAL_v3_MITRA_TO_ANTIGRAVITY.md` in Google Drive, verified exact byte size (`164162`) and SHA-256 (`92f047171b7cd0e235b7317ec0f84fa37b9f69b150fc87da9eb6626be9acce54`), audited for zero PII/secrets, added GPL-3.0 `LICENSE`, `NOTICE`, and `README.md`, cloned and pushed `zistgah/santa` on `main`, enabled GitHub Pages, and verified `https://zistgah.org/santa/` returned `HTTP/1.1 200 OK` (`Content-Length: 164162`).
2. **OpenTimestamps & First Archive (`6aa3c5e`):** Recorded first public archive (`https://archive.is/mGcIT`), generated `SHA256SUMS`, and stamped all files with `ots stamp`.
3. **v3.1 Post-Delivery Apparition Waves (`9ed1413`):** Enabled `delivery_completed: true`, keeping all 197 Open Toy Factories open globally while Quantum Tumtum apparitions sweep all 35 meridians in continuous waves, and added the rotating ecosystem & contribution invitations ticker.
4. **v4.0 Modular Refactor, 3D Globe, Domes, Mah & ZB (`5f3e863`):** Extracted monolithic `index.html` into `config/`, `css/`, and `js/`; built Three.js r128 3D Globe with `zistgah/dome` geodesic habitats at all 35 stops and added `Mah` (`Zistgah-e-Mahtab`, OASIS, lander, `0.165g`) and `ZB` (`Zistgah-e-Bahram`, Mangal Kamna, quadrotor, `0.38g`).
5. **v5.0 Collapsed Full-Viewport UI, Intention Gates & Chakra Orrery (`dbb4262`):** Collapsed all open panels/bars by default, set exact 1-line disclaimer (`Disclaimer: Contains AI. Under adult supervision only`), added floating edge Icon Dock with Intention Gate modal, gated Esri Satellite Earth tiles + illustrative orbital satellites behind explicit confirmation, and reused `project-ilm/chakra` (`vendor/chakra-core.js`) for the To-Scale Solar System Orrery.
6. **v5.1 Root-Cause Fixes & Refactor (`7119b05`):** Fixed `window.Chakra` global export mismatch + hidden WebGL container sizing + added 2D Canvas Orrery fallback; removed Carto (`cartocdn.com`) API-key tiles completely and rendered Offline/Night Globes 100% locally via `window.Chakra.COAST`; extracted reusable `js/globe-textures.js` and `js/intention-gate.js`.
7. **Documentation & Handoff Suite:** Mirrored the complete markdown governance, contemplative, provenance, and AI-handoff documentation set from `ghonchu/dedupe` and added `scripts/verify.py` + `.gitignore`.
