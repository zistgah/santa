<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Architect and connected project estate

## Scope and evidence

This profile summarizes the work described by Abhishek Choudhary in [Rahnuma](https://zistgah.org/rahnuma/), a guide whose page identifies its author as “Abhishek Choudhary, AyeAI” and labels this release version 2.0.0, dated 3 October 2026. The page was read directly for this record. It describes a connected architecture and a dated repository catalogue; it is an author-produced account, not an independent audit of every project or result.

The professional connection is corroborated by AyeAI's [team profile](https://ayeai.ayeam.com/team/), which identifies Choudhary as Founding Architect & Convenor and describes his prior IBM systems work and Hindawi Programming System. His [ORCID record](https://orcid.org/0009-0002-0684-8320) lists AyeAI, Project ILM and IBM Research India, but labels the employment details self-asserted. This matching combination is more specific than a name-only search; unrelated people named Abhishek Choudhary are excluded.

## Architectural thesis

Rahnuma presents the projects as one evolving technical estate rather than unrelated products. It asks readers to assess the work through code, derivations, and measurements rather than relying on the architect's titles or biography. Its stated invariant is to preserve meaning, intent, identity, agency, capability, provenance, equity, and continuity as languages, scripts, formalisms, machines, substrates, and social settings change.

The guide traces five intersecting lines:

1. **Language and computational identity:** Romenagri's reversible transliteration, Hindawi's programming stack, Project ILM's multilingual and multiscript extension, and PANINI's shared construct model.
2. **Cognition and event-driven computation:** PEDLER and related cognitive-learning work, embodied systems, QEDLER, and the later PRATIK and Zamin directions.
3. **Embodiment, medicine, and field systems:** medical devices and telepresence, robotics, autonomous systems, GramSheel, and Project VIKRAM.
4. **Knowledge and reasoning:** UKOP and FAKIR as a knowledge architecture and kernel, Dhancha as a domain spine, with domain tools and workbenches built around them.
5. **Continuity and civilisation:** Humanesque, TransEg, and the proposed extensions to digital identity and habitats.

These are the guide's own groupings and historical claims. Dates, award descriptions, and implementation maturity should be checked against the linked repositories and primary records before being repeated as independently established facts.

### Application to this project's UI architecture

For this dedupe workbench, the profile's emphasis on agency and continuity has a concrete implementation consequence: an agent should send declarative display configuration through a protocol, and the running UI should accept it and redraw without changing component source code. The agent also needs a readback of the actual rendered frame to distinguish intended configuration from observed display. This is the owner's application of the broader architecture to this project, not a claim that Rahnuma specifies this dedupe implementation.

## System architecture in Rahnuma

Rahnuma describes **Humanesque** as the common core, with **Kaivalyik**, **Zistgah**, and **Cosmopolis** as parallel cultural projections rather than sequential stages. The working repositories are primarily organized under Zistgah, Project ILM, and HindawiAI GitHub organizations.

Its software realization stack is described as:

- **Language front ends:** Project ILM and language-specific parsers, with Sanskrit as a current focus.
- **Script bridge:** Romenagri, intended to carry names and program text through existing compiler toolchains and map them back to their scripts.
- **Middleware and common semantics:** PANINI front ends and the PANINI construct model.
- **Realization back ends:** host toolchains, PANINIq for oscillator/quantum substrates, PANINIb for biological realization, and PANINIphy for physical systems.
- **Knowledge, workflows, and evidence:** FAKIR, UKOP, Dhancha, the cyclers, GENIE, AAB, Mez, and the estate's provenance tools.

The guide emphasizes keeping states such as desired, predicted, observed, and validated outcomes distinct. It also describes a fixed provenance order—seal, clear, attest, mint—assigning separate roles to Tok DOI, spiguard, Candor, and Misty DOI. These are architectural descriptions from Rahnuma; this document does not certify that each component is complete or independently validated.

## Named projects and connections

| Area | Projects named in Rahnuma | Connection described by the sources |
|---|---|---|
| Programming and scripts | Hindawi Programming System, Romenagri, Project ILM, PANINI, tajziya | The AyeAI team profile attributes Hindawi to Choudhary; the [Hindawi 2021.6 notebook](https://colab.research.google.com/github/hindawiai/hindawi2020/blob/master/Notebooks/Hindawi2021.6.ipynb) identifies him as copyright holder and links its source repository. |
| Cognition and substrates | PEDLER, PANINIq, PRATIK, Zamin, QEDLER | Rahnuma presents these as connected event-driven, cognitive, ternary, and quantum research lines; the repository catalogue provides individual project descriptions and DOI references where recorded. |
| Health, robotics, and field work | HMSEI, RDK, Dr Rho, TARA, ANGEL, GramSheel, Project VIKRAM | The [AyeAI profile](https://ayeai.ayeam.com/team/) names the medical, vehicle, and robot projects; the [Project VIKRAM team page](https://projectvikram.github.io/team/) repeats that biography and describes VIKRAM as an inclusive rural digitalization platform. |
| Knowledge and identity | UKOP, FAKIR, Dhancha, TransEg, Humanesque | Rahnuma groups these as a knowledge and continuity architecture and links them to public repositories; their status and claims remain repository-specific. |
| Workbenches and provenance | GENIE, AAB, Mez, matba, khwab, awaz, tilasm, pench, yadein, Misty DOI, Tok DOI | Rahnuma describes these as reusable AI-human work cycles, workbenches, publishing tools, and separate provenance components. |

The guide says its repository inventory was retrieved from GitHub organizations and repository citation/README files on 29 September 2026. Its counts and descriptions are therefore a dated snapshot, not a live count. Project scope can overlap; the names above should not be read as proof that every project is production-ready.

## Career context used for identity matching

The AyeAI team profile describes Choudhary as AyeAI's founder/managing partner and reports more than seven years at IBM as a senior architect working on Power Systems I/O virtualization and firmware, QEMU-based system simulation, and PowerAI. ORCID lists an IBM Research India senior architect role from September 2011 to January 2019 and labels the record self-asserted. Rahnuma's author attribution and the matching project names connect the guide to the same architect. I have omitted personal contact details and unrelated same-name search results.

## Reading and verification limits

- Rahnuma is the primary source for the estate's intended architecture and the author's own account of project history.
- AyeAI's team page, the Project VIKRAM team page, the Hindawi notebook, and ORCID help identify the same person and projects, but they do not independently validate every technical or historical claim.
- The exact Rahnuma URL was not readable in the web-search page renderer, so it was fetched directly by the user's requested URL and read as HTML. This profile summarizes the page and does not reproduce its text.
- Repository existence, releases, licences, DOI records, test status, and hardware demonstrations should be checked individually before making current claims.

## Sources

- [Rahnuma: a working guide to the ILM, PANINI and Zistgah stack](https://zistgah.org/rahnuma/) — author page; version 2.0.0, 3 October 2026; repository catalogue snapshot dated 29 September 2026.
- [AyeAI team profile](https://ayeai.ayeam.com/team/) — biography and project names.
- [ORCID: Abhishek Choudhary](https://orcid.org/0009-0002-0684-8320) — profile and self-asserted employment/project records.
- [Hindawi Programming System 2021.6 notebook](https://colab.research.google.com/github/hindawiai/hindawi2020/blob/master/Notebooks/Hindawi2021.6.ipynb) — project description, author/copyright notice, and source link.
- [Project VIKRAM team](https://projectvikram.github.io/team/) — team biography and project context.
