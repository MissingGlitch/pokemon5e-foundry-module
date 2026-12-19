---
name: propose-commits
description: Commit drafting. Use when asked to suggest, draft, or recommend commit messages; inspect the relevant changes and provide three justified Conventional Commit alternatives.
---

# Propose Commits

## Workflow

- Never create, execute, amend, or modify commits; the user creates commits manually.
- Inspect relevant changes to ensure proposals match their scope; ask for missing information. Separate independent concerns into distinct proposals.

## Commit Format

Write every proposal in English using:

```text
<type>(<scope>): <short imperative description>

<body>

<optional footer>
```

- Always include a body explaining the reason and impact, including previous versus new behavior when relevant. Do not invent details.
- Keep the title imperative, present tense, with a lowercase description after the prefix, without a final period, and ideally within 72 characters.
- Separate title, body, and footer with blank lines; do not add blank lines inside the body.
- Add a footer only when requested, supplied as a reference, or required for a breaking change. For breaking changes, add `!` before the colon and a `BREAKING CHANGE:` footer.

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Prefer a brief, stable, lowercase scope when applicable. Recommended scopes: `actor`, `item`, `capture`, `combat`, `moves`, `types`, `packs`, `ui`, `sheets`, `settings`, `dnd5e`, `build`, `ci`, `docs`. Omit it for project-wide changes or when no area clearly applies; avoid generic scopes like `misc`, `others`, or `changes`.

## Response

Provide exactly three valid alternatives in a plaintext code block. Precede them with a comparison table (one row per commit part—type, scope, title, body, footer—and one column per alternative). Explain each alternative's type, scope, title, body, and footer individually, then recommend the best fit briefly.
