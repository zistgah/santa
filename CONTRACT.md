<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Project contract for human and AI contributors

This contract applies to every human and automated contributor working in `zistgah/santa`. Read [AGENTS.md](AGENTS.md), [CONTEXT.md](CONTEXT.md), [INTENTIONS.md](INTENTIONS.md), [CONTRIBUTORS.md](CONTRIBUTORS.md), [CASCADE.md](CASCADE.md), [COURT_TEST.md](COURT_TEST.md), [CYAPA.md](CYAPA.md), [MISTY.md](MISTY.md), [PROVENANCE.md](PROVENANCE.md), [CONVERSATION.md](CONVERSATION.md), [KAIVALYIK.md](KAIVALYIK.md), [FANA.md](FANA.md), [ANA.md](ANA.md), [CONSCIOUS.md](CONSCIOUS.md), and [I_AM.md](I_AM.md) alongside it.

## Authority and repository changes
1. Human instructions define the project goal. Preserve their chronological provenance in [INTENTIONS.md](INTENTIONS.md).
2. Remote Git operations (push, publish, GitHub Pages changes) require explicit human instruction.
3. Do not claim a human approved a plan, license change, or release unless that approval is explicit and recorded.
4. Never introduce personal data, raw email addresses, tracking scripts, cookies, or unapproved external network fetches.
5. Verify every change with `python3 scripts/verify.py` before committing.

## Copyright, licensing, and trademarks
- **Portal code:** `SPDX-License-Identifier: GPL-3.0-only` (see [LICENSE](LICENSE)).
- **Story, text, poster artwork, and marks:** `(c) 2026 Abhishek Choudhary, AyeAI. All rights reserved.` (see [NOTICE](NOTICE)).
- **Community contributions:** `CC BY-SA 4.0` as stated on each item.
- **Reused upstream components:**
  - `project-ilm/chakra` (`vendor/chakra-core.js`, `SPDX-License-Identifier: GPL-3.0-or-later`, Copyright (C) 1993-2026 Abhishek Choudhary).
  - `zistgah/dome` cosmography & dome geometry pattern (`doi:10.5281/zenodo.21449034`).
- Code licenses grant copyright permissions only and no right in any trademark (AyeAI, AyeCNSe, AyeAM, Zistgah, Praktan Express).
