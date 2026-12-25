<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Project provenance protocol

This document explains the provenance layers maintained in `zistgah/santa` and states clearly what each layer establishes.

## Provenance Layers
1. **Human Direction ([INTENTIONS.md](INTENTIONS.md)):** Chronological register of human prompts steering the repository, preserving original phrasing and applying the `[ARE: ...]` marker if unparliamentary wording appears.
2. **File Digests ([SHA256SUMS](SHA256SUMS)):** SHA-256 checksums for all published repository files, verified with `sha256sum -c SHA256SUMS` and `python3 scripts/verify.py`.
3. **OpenTimestamps Sidecars (`*.ots`):** Cryptographic commitments submitted to public OpenTimestamps calendars (`a.pool.opentimestamps.org`, `b.pool.opentimestamps.org`, `a.pool.eternitywall.com`, `ots.btc.catallaxy.com`). Freshly stamped proofs are **pending calendar confirmation** until upgraded with `ots upgrade *.ots` after Bitcoin block inclusion. Never describe a pending `.ots` file as Bitcoin-confirmed.
4. **Public Web Archive:** First live archive recorded at [https://archive.is/mGcIT](https://archive.is/mGcIT) (`Zistgah Live Santa Tracker Map & Open Toy Factory | Project ILM 76`).
5. **Upstream Component Provenance:**
   - `vendor/chakra-core.js` — verbatim upstream copy from `project-ilm/chakra` (`v1.4.1`, `GPL-3.0-or-later`).
   - `zistgah/dome` — cosmography & geodesic dome pattern (`doi:10.5281/zenodo.21449034`).
6. **Git History:** Each independently reviewable release (`v3.0`, `v3.0+OTS`, `v3.1`, `v4.0`, `v5.0`, `v5.1`, and this documentation suite) is recorded as a signed/attributed commit on `main`.
