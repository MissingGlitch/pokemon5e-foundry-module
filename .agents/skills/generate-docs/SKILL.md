---
name: generate-docs
description: Generate or update Docsify pages under docs/ from OpenSpec artifacts, live agent memories, and implementing source code. Use when asked to document a feature or topic, create for-users/for-developers pages, or sync docs/ with OpenSpec changes.
---

# Generate Docs

## Inputs

Read every applicable source before writing:

- OpenSpec artifacts: relevant `openspec/changes/<name>/` files (`proposal.md`, `design.md`, `specs/**/spec.md`, `tasks.md`) or synced `openspec/specs/**`.
- Live memories: relevant `.agents/memories/**` entries; frozen archived memories are historical evidence only, not current behavior.
- Implementing source code under `src/` or elsewhere.
- Latest relevant verification result under `docs-verification-results/` for the topic (highest `-<n>` suffix), addressing every reported discrepancy.

Never write a claim without OpenSpec, memory, or code evidence.

## Mandatory Human Questions

Ask and wait for the human before every decision, including obvious ones and wording not settled by evidence: topic scope, titles, slug, audience placement, paired pages, and any source ambiguity or conflict. Never choose silently.

## Workflow

1. Identify the topic and slug. For a module feature, the slug must match the feature name so `src/features/<feature>/` and its docs locate each other.
2. Read the inputs, including the latest verification result, and list each planned claim's evidence and how every reported discrepancy will be addressed.
3. Confirm with the human which audiences apply:
    - `docs/for-users/<slug>.md`: observable player/game-master behavior; no internal implementation detail.
    - `docs/for-developers/<slug>.md`: mechanism, internal APIs, invariants, extension points; implementation detail allowed.
    - Single-audience topics exist only in that section.
4. Write all content in English.
5. When both versions exist, share the slug and add reciprocal links (for example `[For developers](../for-developers/<slug>.md)` and `[For users](../for-users/<slug>.md)`).
6. Explain and reference behavior; do not restate normative OpenSpec requirements as the documentation's own contract.
7. Update `docs/_sidebar.md` in the same change whenever a topic is added, renamed, or removed, under the correct audience section.
8. Update the relevant section index (`docs/for-users/index.md` or `docs/for-developers/index.md`) when needed so navigation reflects published pages.
9. Report pages written, evidence sources, human decisions, and how each discrepancy from the latest verification result was addressed. Verification runs separately via `verify-docs` in another session; never mark documentation as verified.

## Memory Retirement

Remove live `.agents/memories/` entries only after superseding documentation is generated and verified by `verify-docs`. Preserve archived prototype memories as historical evidence.
