# Proposal

## Why

The module needs a public, versioned documentation site so that future contributors can build on pokemon5e (fakemons, mechanics, compendiums) without reverse-engineering the codebase. Today all project knowledge lives in agent memories and archived OpenSpec changes — invisible to humans and unversioned with the code. Establishing the `docs/` site and the documentation conventions now, before feature work continues, prevents documentation debt from accumulating.

## What Changes

- Add a `docs/` directory powered by Docsify: `index.html`, `.nojekyll`, `_sidebar.md`, and `index.md`, with the dark theme, GitHub repository corner, Pokémon 5e logo, collapsible chevron sidebar controls, underlined sidebar group headings, and audience-aware pagination labels.
- Organize all content in English under two audience sections: `for-users/` (non-technical, player-facing) and `for-developers/` (technical, contributor-facing), each with its own `index.md`.
- Define topic pairing by shared slug across sections, with mandatory reciprocal cross-links when both audience versions exist.
- Add two project skills under `.agents/skills/`:
    - a documentation generation skill that reads OpenSpec artifacts, live memories, and source code, always asks the human before deciding, and writes `docs/` pages;
    - a documentation verification skill that independently compares generated docs against OpenSpec artifacts and real code, run in a separate session.
- Define the memory-retirement rule: live `.agents/memories/` entries may only be removed after their corresponding documentation is verified.
- Produce one proof-of-concept documentation page set generated from the archived `compendium-i18n-prototype` change, exercising both skills end to end.

## Capabilities

### New Capabilities

- `project-docs`: The public documentation site structure, audience conventions, content rules, and the generation/verification skill workflow that keeps `docs/` synchronized with the codebase.

### Modified Capabilities

- None.

## Impact

- New files: `docs/` (Docsify infrastructure and content), `.agents/skills/<generate-docs>/`, `.agents/skills/<verify-docs>/`.
- No runtime module code changes; `src/` is unaffected.
- GitHub Pages activation is intentionally out of scope: it is a manual repository setting that will be done later by the human.
- Dependencies: the Docsify preview CLI (`docsify-cli` or equivalent) may be added as a dev dependency if needed for local preview and automated checks; it must not alter the `docs/` content files.
- Establishes conventions that all future OpenSpec changes will follow when documentation is generated.
