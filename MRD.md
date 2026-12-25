<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Product Requirements (MRD): Zistgah Santa Tracker Globe & Open Toy Factory

## Purpose
Deliver a safe, zero-PII, multilingual, offline-first festive portal that introduces families and children (under adult supervision) to open craft ("understand and then build"), Linguistic and Cultural Equity (Project ILM 76), Tri-World Zistgah habitats (`AZ`, `Mah`, `ZB` with `zistgah/dome`), and real astronomical literacy via `project-ilm/chakra`.

## Target Users & Actors
- **Children & Families (always under adult supervision):** Explore the 3D Globe, Quantum Tumtum apparition waves, Kid Comics, Habitat Parcel Catcher, and 1.5 V DIY Open Toy Builder.
- **Adults, Educators & Makers:** Verify mother tongues in Project ILM 76, inspect the to-scale Chakra Orrery, and submit zero-PII open contributions under CC BY-SA 4.0 or GPL-3.0-only via the Adults' Desk.
- **Ecosystem Contributors & AI Agents:** Reuse the modular components (`js/globe-textures.js`, `js/worlds-dome.js`, `js/orrery-chakra.js`, `js/intention-gate.js`) across Zistgah portals without lock-in or fork drift.

## Core Functional Requirements
1. **Full-Viewport, Collapsed-by-Default Stage:** Exact 1-line top disclaimer (`Disclaimer: Contains AI. Under adult supervision only`) with expandable full legal/privacy notice; all bars, menus, and workshop panels start folded inside edge icons.
2. **Explicit User Intention Before Actions / External Fetches:** Clicking any icon confirms user intention; Esri World Imagery tiles, orbital satellites, and Google Translate NEVER load silently on page load.
3. **3D Globe + Tri-World Habitats (`AZ`, `Mah`, `ZB`):**
   - Zistgah geodesic domes (`zistgah/dome`) placed at all 35 UTC meridian stops on Earth (`AZ`) plus 197 Open Toy Factories.
   - `Mah` (`Zistgah-e-Mahtab`, Moon, pin `OASIS`, lander, `0.165g`) and `ZB` (`Zistgah-e-Bahram`, Mars, pin `Mangal Kamna`, quadrotor, `0.38g`) rendered with their own habitat domes and clickable pins.
   - Offline Globe and Night Globe render 100% locally via `window.Chakra.COAST` with zero API keys.
4. **Continuous Post-Delivery Apparition Waves & Ecosystem Ticker:** After the 26-hour delivery completes, all 197 Open Toy Factories remain open globally while Quantum Tumtum apparitions continue in waves alongside rotating ecosystem messages and contribution invitations.
5. **To-Scale Solar System Orrery (`project-ilm/chakra`):** Reuses `vendor/chakra-core.js` to render Sun, 8 planets, Moon (`Mah`), `Chakra.STARS`, and constellations in True AU and Log views, with a 2D Canvas fallback.
6. **Child Safety & Zero-PII:** Strictly 1.5 V cells only for physical kids' toys; zero cookies, zero accounts, zero analytics, zero personal data.
