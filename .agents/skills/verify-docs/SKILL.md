---
name: verify-docs
description: Independently verify Docsify pages under docs/ against OpenSpec artifacts and actual source code. Use after generate-docs or when checking documentation accuracy and reporting discrepancies with file and claim locations.
---

# Verify Docs

## Independent Session Rule

Verify in a session separate from the one that generated the documentation so shared context cannot mask errors. If this session generated the pages, stop and ask the human for a fresh session.

## Inputs

Read the pages under `docs/` with:

- Relevant OpenSpec artifacts (`openspec/changes/<name>/` or `openspec/specs/**`).
- Relevant live `.agents/memories/**` entries.
- The implementing source code referenced by the artifacts and pages.

## Workflow

1. Identify the pages to verify: the requested topic or every page under `docs/`.
2. Compare every claim against OpenSpec artifacts, memories, and source code; do not rely on the generator's summary or assumptions.
3. Check every page:
    - Content is in English.
    - `for-users/` describes observable player/game-master behavior without internal implementation detail; `for-developers/` matches current implementation and artifacts.
    - Paired topics share a slug and link to each counterpart.
    - Added, renamed, or removed pages appear under the correct section in `docs/_sidebar.md`.
    - Documentation explains and references behavior without restating normative OpenSpec requirements as its own contract.
    - Every claim has OpenSpec, memory, or code evidence.
4. Report every discrepancy with page path, claim location (section, line, or quoted text), evidence path/line, what differs, and recommended correction. Do not report clean until every page passes.
5. Do not modify documentation, source, or artifacts during verification unless the human explicitly asks; report findings so the generator can fix them and verification can be re-run.
6. Before finishing, save complete conclusions to a Markdown file under `docs-verification-results/` per **Verification Result Files**, so `generate-docs` can read them next pass.

## Verification Result Files

Write every verification run under `docs-verification-results/` at the repository root, outside published `docs/`.

- Name files after the verified page slug (Markdown filename without `.md`) plus a verification number: `compendium-i18n-prototype-1.md`. Verify paired topics sharing a slug together in one combined file. For section index pages, include the audience folder, such as `for-users-index-1.md` or `for-developers-index-1.md`.
- If `docs-verification-results/<slug>-<n>.md` exists, use the next number (`-1`, `-2`, `-3`, ...). Never overwrite an earlier result.
- Include the verified page paths, verification date, overall result (`clean` or `discrepancies found`), OpenSpec artifacts/memories/source files consulted, every discrepancy (page path, claim location, evidence path/line, difference, recommended correction), passed checks, and unresolved questions.
- Create only the new result file; do not edit verified pages or other repository files during verification.

## Completion

Documentation is complete only after verification reports no discrepancies. Retire live `.agents/memories/` entries only after superseding documentation passes verification; preserve archived prototype memories.
