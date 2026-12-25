<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Work Ledger & AI Pickup Prompts

Updated: 2026-12-25

## 1. Verified Baseline & Provenance Anchors
- **Repository:** `/shared/santa` (`https://github.com/zistgah/santa`), branch `main`.
- **Live URL:** `https://zistgah.org/santa/`
- **First Archive:** `https://archive.is/mGcIT`
- **Verification Script:** `python3 scripts/verify.py`
- **Checksums & OTS:** `SHA256SUMS` + `*.ots` (submitted to 4 OpenTimestamps calendars; pending Bitcoin block confirmation until upgraded with `ots upgrade *.ots`).
- **Upstream Reuse:**
  - `vendor/chakra-core.js` from `project-ilm/chakra` (`v1.4.1`, GPL-3.0-or-later)
  - `zistgah/dome` cosmography & dome geometry (`doi:10.5281/zenodo.21449034`)

## 2. Active Ledger Items
| ID | Area | Description | Status |
|---|---|---|---|
| WL-SANTA-001 | Provenance | Upgrade pending `.ots` proofs via `ots upgrade *.ots` after Bitcoin confirmation | Pending block confirmation |
| WL-SANTA-002 | QA | Run live browser E2E check across 3D Globe, Satellite Intention Gate, Mah/ZB focus, and Chakra Orrery | Open |
| WL-SANTA-003 | Pages | Confirm whether owner wants `https_enforced: true` on `zistgah/santa` GitHub Pages | Pending human ruling |
| WL-SANTA-004 | Cycle 2 | Implement Cycle 2 Romenagri round-trip module (`2026-12-26`) | Planned |
| WL-SANTA-005 | Orrery | Add clickable constellation labels & nakṣatra yogatārā toggle in `js/orrery-chakra.js` | Planned |
| WL-SANTA-006 | Satellites | Optional user-loaded TLE / orbital preset selector inside Satellite Data popover (strictly intention-gated) | Planned |

## 3. Ready-to-Paste AI Pickup Prompts
- **Verify & Upgrade OTS:** `Read AGENTS.md, CONTEXT.md, and HANDOFF.md in /shared/santa. Run python3 scripts/verify.py and ots upgrade *.ots, record results in PROOFS.md, and report status.`
- **Build Cycle 2:** `Read AGENTS.md, ARCHITECTURE.md, and AGILE_BACKLOG.md in /shared/santa. Implement WL-SANTA-004 (Cycle 2 Romenagri round-trip) as a modular JS file without breaking any invariant in scripts/verify.py.`
- **Enhance Orrery:** `Read js/orrery-chakra.js and vendor/chakra-core.js in /shared/santa. Add optional constellation & nakshatra label toggles (WL-SANTA-005) while preserving both WebGL and 2D Canvas fallback modes.`
