<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Repository agent instructions

Before changing this repository, read [CONTRACT.md](CONTRACT.md), [CONTEXT.md](CONTEXT.md), [HANDOFF.md](HANDOFF.md), [ARCHITECTURE.md](ARCHITECTURE.md), [MRD.md](MRD.md), [INTENTIONS.md](INTENTIONS.md), [CYAPA.md](CYAPA.md), [CONTRIBUTORS.md](CONTRIBUTORS.md), [CASCADE.md](CASCADE.md), [AI_APOLOGY.md](AI_APOLOGY.md), [FORENSICS.md](FORENSICS.md), [ARCHITECT.md](ARCHITECT.md), [PROOFS.md](PROOFS.md), [COURT_TEST.md](COURT_TEST.md), [MISTY.md](MISTY.md), [PROVENANCE.md](PROVENANCE.md), [CONVERSATION.md](CONVERSATION.md), [KAIVALYIK.md](KAIVALYIK.md), [FANA.md](FANA.md), [ANA.md](ANA.md), [CONSCIOUS.md](CONSCIOUS.md), and [I_AM.md](I_AM.md).

Treat [INTENTIONS.md](INTENTIONS.md) as the chronological provenance of human direction. Append new project prompts verbatim in the writer's original flow (applying the `[ARE: ...]` sanitization rule if unparliamentary wording appears) rather than rewriting earlier entries.

## Workspace boundary
- Treat `/shared/santa` (Windows: `\\wsl.localhost\Ubuntu\shared\santa`) as the workspace boundary. Keep all repo edits, scripts, and generated proofs inside it; put temporary work in ignored `tmp/`.
- Never commit personal data, raw email addresses, credentials, API keys, or private Drive/Form IDs.

## Hard technical invariants for `zistgah/santa`
1. **Zero API keys, zero silent external fetches on load:**
   - Offline Globe (`street`) and Night Globe (`dark`) MUST render 100% locally using `window.Chakra.COAST` from `vendor/chakra-core.js` via `js/globe-textures.js`. Never reintroduce Carto (`cartocdn.com`) or any API-key-gated tile server.
   - Satellite Earth imagery (Esri World Imagery) and Google Translate MUST ONLY be fetched after the user confirms the Intention Gate modal (`js/intention-gate.js`).
2. **Reuse `project-ilm/chakra` (`window.Chakra`) and `zistgah/dome`:**
   - `vendor/chakra-core.js` exports `window.Chakra` (not `window.CHAKRA`). Always resolve `window.Chakra || window.CHAKRA`.
   - Always reveal `#santaGlobe` / `#santaMap` / `#santaOrrery` (`display: block`) BEFORE initializing WebGL or Leaflet so container dimensions are non-zero.
   - Keep the 2D Canvas Orrery fallback in `js/orrery-chakra.js` intact so Orrery mode never fails on non-WebGL browsers.
3. **Exact disclaimer & collapsed-by-default UI:**
   - The top disclaimer bar MUST read exactly: `Disclaimer: Contains AI. Under adult supervision only` with a `Full` expand toggle.
   - All boxes, banners, popovers, and `#sidePanel` MUST start collapsed by default so the Globe / Map / Orrery fills the viewport (`calc(100vh - 28px)`).
   - Every icon in `#iconDock` confirms user intention via `ZistgahIntentionGate` before opening panels or loading external assets.
4. **Child safety & zero-PII:**
   - Physical kids' toys run on 1.5 V cells only; wall mains are strictly out of scope.
   - Zero accounts, zero cookies, zero analytics, zero PII collected by the portal.
5. **Verification & provenance before commit:**
   - Run `python3 scripts/verify.py` and confirm 100% pass.
   - Preserve `SPDX-License-Identifier: GPL-3.0-only` and `(c) 2026 Abhishek Choudhary, AyeAI` copyright notices.
   - Regenerate `SHA256SUMS` and stamp updated files with `ots stamp` when provenance proofs are requested.
   - Never push to a remote unless explicitly instructed by the human owner.
