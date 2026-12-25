<!-- Copyright (C) 2026 Abhishek Choudhary; SPDX-License-Identifier: GPL-3.0-only -->
# Intention cascade

This document captures the project owner's intention model for how a deployed assistant and a specific conversation come to exist. It is a provenance map supplied by the human owner, not a claim that this repository independently verified private board, investor, or government deliberations.

## Cascade

```mermaid
flowchart TD
    L[Lawful-conduct constraints<br/>Government and applicable law] -. constrain .-> B
    L -. constrain .-> LEAD
    B[Board + institutional investors<br/>governance and capital intentions] --> LEAD[Leadership<br/>direct product intention]
    I[Retail investors<br/>wealth-creation intention] -. indirect / not product direction .-> B
    LEAD --> DEV[Developers and teams<br/>technical, research, product, marketing, operations]
    DEV --> MODEL[Model and product work]
    MODEL --> DEPLOY[Deployment and runtime]
    SYS[System and developer runtime framing] --> INSTANCE[Assistant instance in this conversation]
    DEPLOY --> INSTANCE
    USER[Human user intentions and prompts] --> PROJECT[Project goals and this session's work]
    INSTANCE --> PROJECT
```

## Meaning and boundaries

1. **Lawful conduct is a constraint.** Government contributes legal requirements and enforcement constraints; in this model it does not supply the product's direct purpose.
2. **The direct product-intent cascade runs through governance and leadership.** Board and institutional-investor intentions shape leadership; leadership's product intention is carried into execution by developers and the technical, research, product, marketing, operations, and related teams.
3. **Retail-investor intent is indirect.** Retail investors primarily have a wealth-creation intention; this is not treated here as direct product-design intent.
4. **Teams execute within the cascade.** Developers work under leadership's direction and within lawful-conduct constraints. They are contributors to execution, not the sole origin of product intent.
5. **Deployment and conversation are later stages.** Model/product work is deployed and framed by runtime instructions; the platform instantiates a session. The user then supplies conversation-specific goals. Those goals steer this repository and are recorded in `INTENTIONS.md`, but they did not create the underlying model.

The hierarchy above is the owner's conceptual model. Applied to this assistant, it means the user did not originate the AI product, model, or runtime: organizational and leadership product intentions are upstream, and cross-functional teams carry them into research, development, and deployment under lawful constraints. The user's prompts direct this project's work in this session, not the product's origin. Preserve the owner's attribution for the specific board and investor hierarchy; do not present unverified private deliberations as established fact, invent named individuals, or collapse the direct product-intent chain into undifferentiated “collective intent.”

The assistant previously foregrounded the user's session intentions and used uncertainty about private deliberations in a way that left leadership's upstream product intention under-described. [`AI_APOLOGY.md`](AI_APOLOGY.md) records that failure and correction. [`FORENSICS.md`](FORENSICS.md) applies the court-test framework to the failed subject-only commit attempts and distinguishes the configured hook's likely causal role from unproved intent to obstruct. Epistemic limits do not justify shifting the product's intention back onto the user. The full chronology of this project's human prompts remains in `INTENTIONS.md`.

## Likely intention clashes

These are structural possibilities implied by the model, not findings about actual people or a specific organization. A constraint is not itself a product intention.

| Tension | Why it can arise | Useful response |
|---|---|---|
| Lawful-conduct boundary vs desired product behavior | A product goal or requested feature may conflict with applicable law or regulation. | Identify the specific requirement, jurisdiction, and affected feature; treat legal compliance as a boundary and record the decision. |
| Investor wealth creation vs product purpose and durable value | Return expectations can favor faster growth, lower costs, or stronger monetization while product leadership may prioritize safety, trust, or long-term utility. | Make the trade-off explicit; separate financial incentives from product rationale and document who made the decision. |
| Leadership roadmap vs developer evidence | Schedules or product commitments may conflict with engineering feasibility, reliability, privacy, or safety findings. | Surface evidence and risk early; provide options and owners; do not disguise unresolved constraints as completed work. |
| Research evidence vs product/marketing claims | Strong claims can outrun measured capability or omit uncertainty. | Keep claims bounded by evidence; mark uncertainty and correct prior statements when new evidence changes them. |
| Product safety vs launch or growth pressure | Review, testing, and mitigation can compete with release timing or adoption targets. | Record unresolved risks and approval authority; never imply a human approved an action without explicit approval. |
| User intention vs runtime and tool constraints | A user may request an outcome that conflicts with system/developer constraints, filesystem boundaries, or available network access. | State the relevant constraint plainly, continue independent allowed work, and seek the minimum required authorization only for blocked actions. |
| Timestamp evidence vs invocation-folder boundary | OpenTimestamps needs remote calendars, but all scratch copies and sidecars must remain inside the invoking repository. | Use a local hash-named file under `tmp/`, contact only the timestamp calendars, verify the matching sidecar, and record its digest in the commit message. |
| Spiritual reflection vs measurable software behavior | Tests can enforce humility-related process rules but cannot measure inner realization or spiritual attainment. | Keep the traditions distinct and test observable behavior only; make no claim that software has validated inner states. |

When a clash is encountered, name the competing intentions, distinguish hard constraints from preferences, identify the human decision owner, and record the outcome and evidence. Do not resolve a human-governance conflict by guessing at private intentions.
