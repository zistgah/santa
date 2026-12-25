<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Verification & Provenance Proofs

Updated: 2026-12-25

## 1. Initial Canonical Drive Artifact (v3.0)
- **Drive File:** `Zistgah_Santa_Tracker_FINAL_v3.0_index.html` (`1MzH9sXDbuRvm-j7wkdYEgYPbKK95S0-s`)
- **Byte Size:** `164162` bytes (matched `SANTA_TRACKER_GO_LIVE_CASSETTE_FINAL_v3_MITRA_TO_ANTIGRAVITY.md`)
- **SHA-256:** `92f047171b7cd0e235b7317ec0f84fa37b9f69b150fc87da9eb6626be9acce54`
- **GitHub Pages Live Verification (`166678b`):**
  - `https://zistgah.org/santa/` -> `HTTP/1.1 200 OK`, `Content-Length: 164162`
- **First Public Archive:** https://archive.is/mGcIT

## 2. Commit History & Checkpoints on `main`
- `166678b` — Publish Zistgah Santa Tracker FINAL v3.0 (`GPL-3.0-only`)
- `6aa3c5e` — Add `SHA256SUMS`, OpenTimestamps proofs, and first archive link
- `9ed1413` — Keep Santa apparitions running in waves with ecosystem messages (`v3.1`)
- `5f3e863` — Refactor into reusable modules with 3D Satellite Earth Globe, `zistgah/dome` at every stop, `Mah` & `ZB` (`v4.0`)
- `dbb4262` — Full-viewport collapsed UI, intention gates, on-demand satellite data & Chakra Orrery (`v5.0`)
- `7119b05` — Fix Chakra Orrery binding, remove Carto API-key tiles via `Chakra.COAST`, refactor textures & intention gate (`v5.1`)

## 3. OpenTimestamps Status
- Calendars submitted: `a.pool.opentimestamps.org`, `b.pool.opentimestamps.org`, `a.pool.eternitywall.com`, `ots.btc.catallaxy.com`.
- Status: Pending Bitcoin block anchoring (upgrade later via `ots upgrade *.ots` and verify via `ots verify <file>.ots`).
