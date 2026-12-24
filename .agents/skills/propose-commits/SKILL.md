---
name: propose-commits
description: Commit drafting. Use when asked to suggest, draft, or recommend commit messages; inspect the relevant changes and provide three justified Conventional Commit alternatives.
---

# Propose Commits

## Workflow

- Never create, execute, amend, or modify commits; the user creates commits manually.
- Inspect the relevant diff and files and confirm the intended effect before proposing. If intent, scope, or effect is unclear, ask for the missing information; never invent details.
- Split independent concerns into distinct proposals, classified by intent and effect (not by file extension or author). If they cannot be split, use the dominant purpose and state it in the body.

## Commit Format

Write every proposal in English using:

```text
<type>(<scope>): <short imperative description>

<body>

<optional footer>
```

Omit `(<scope>)` only when the scope rules below say to omit it.

- Always include a body explaining reason and impact, including previous versus new behavior when relevant.
- Keep the whole title, prefix included, within 72 characters. Use imperative present tense, lowercase description after the prefix except proper nouns and acronyms, and no final period.
- Separate title/body and body/footer with exactly one blank line. Never wrap the body for length: a line break is allowed only at a sentence boundary (immediately after a period) when it improves readability, never mid-sentence. Keep the body itself at 500 characters or fewer (title and footer are not counted); if it would exceed that, condense it or split concerns instead of expanding it.
- When a title or body references a skill, use its kebab-case id (the frontmatter `name`, e.g. `use-deepwiki`, `foundry-lead-notes`, `propose-commits`), never its display name, and always pair it with the word `skill` so readers who do not know the ids can tell what it is: at least once in the title and at least once in the body. Later body mentions may drop the word `skill`.
- Add a footer only when requested, supplied as a reference, or required for a breaking change. For breaking changes, put `!` before the colon (`feat(scope)!:`) and add a `BREAKING CHANGE:` footer.

## Choosing the Type

Try the types in this order and use the first that fits: `feat`, `fix`, `test`, `docs`, `style`, `refactor`, `perf`, `build`, `ci`, `chore`, `revert`. `chore` is the last resort, after every other type fails.

| Type       | Use when                                                                                                                                                                                                                                                                                  | Do not use when                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `feat`     | The change adds a new capability to the module, including a new feature module, prototype code, or initial translations.                                                                                                                                                                  | It only restructures existing code (use `refactor`), tests existing behavior (use `test`), or creates entry-point scaffolding with no new capability (use `refactor`). |
| `fix`      | The change corrects behavior that is demonstrably broken or regressed.                                                                                                                                                                                                                    | Nothing was broken, e.g. a rename for consistency (use `build(tooling)` or `refactor`), or a pure restructuring.                                                       |
| `test`     | The change only adds or changes tests, or fixtures that directly exercise behavior.                                                                                                                                                                                                       | It changes production behavior; when tests accompany a `feat`/`fix` in the same commit, the production intent governs the type.                                        |
| `docs`     | The change is descriptive documentation only: README text, specifications, research notes, memories, or explanations. No executable product code changes.                                                                                                                                 | The files prescribe agent behavior or tooling (see `chore(agents)` below), or executable/tooling files change with the prose.                                          |
| `style`    | Formatting only, with no semantic change: whitespace, line endings, formatting-rule output.                                                                                                                                                                                               | Any token, identifier, path, or behavior changes.                                                                                                                      |
| `refactor` | Restructuring, renaming, moving, splitting, or merging code with no behavior change and no bug fix, including entry-point/module-structure rewiring that adds no capability.                                                                                                              | New capability is added (use `feat`) or a bug is fixed (use `fix`).                                                                                                    |
| `perf`     | A performance improvement with unchanged behavior.                                                                                                                                                                                                                                        | Behavior or APIs change; classify by that change instead.                                                                                                              |
| `build`    | The change affects the build system or external dependencies. **In this project `build` always carries a scope** — see below. Never write bare `build:` or `build(build):`. Local test/lint/format runner config is `build(tooling)`, not `test` or `ci`.                                 | Bare `build:` without one of `tooling`, `packs`, or `release`.                                                                                                         |
| `ci`       | The change adds or modifies server-side automation, e.g. `.github/workflows/` that build, test, or release on push, pull request, or schedule. Local runner configuration is not CI.                                                                                                      | The tooling runs only locally on the developer's machine (use `build(tooling)`).                                                                                       |
| `chore`    | Maintenance or configuration of non-product systems that fits no type above. It may change repository, development, or agent behavior, but not module behavior for users. It is not a synonym for "internal work": scaffolding, tooling, docs, tests, and refactors have their own types. | Any type above fits.                                                                                                                                                   |
| `revert`   | The change undoes a previous commit; name the reverted commit in the body.                                                                                                                                                                                                                | The change is a new fix layered on top of old behavior.                                                                                                                |

### The three `build` scopes

`build` always takes exactly one of these scopes; choose by dominant effect:

- `build(tooling)` — development-only toolchain: dev dependencies and lockfiles, package-manager/workspace config, local ESLint, Prettier, Vitest, and Playwright config, editor settings, and local-only scripts. Nothing here ships to users.
- `build(packs)` — the shipped compendium pipeline: compiling `packs-source/` into Foundry packs, pack build scripts/tooling invocation, and repo policy for tracked compiled pack artifacts (e.g. ignoring or untracking compiled databases so sources are the source of truth for release builds).
- `build(release)` — production of the delivered module artifact: production bundling/minification, module packaging/zipping, and release manifest fields such as version and download URLs.

If a change affects two `build` scopes independently, split it into distinct proposals. `build(tooling)` still applies when its changes are only local runner settings with no dependency or pipeline change.

## Choosing the Scope

Scope identifies the affected subsystem — the subject of the change, never its author or tooling of convenience. Use only this closed list, lowercase, without spaces:

`actor`, `item`, `capture`, `combat`, `moves`, `types`, `packs`, `ui`, `sheets`, `settings`, `dnd5e`, `core`, `i18n`, `agents`, `webdocs`, `tooling`, `release`

Rules:

- Omit the scope for project-wide changes (mass renames, line-ending normalization) or when no listed subsystem clearly dominates. Do not invent a scope for a one-off change; if none fits and the area is not project-wide, ask instead of inventing one.
- Never use generic scopes such as `misc`, `others`, or `changes`, and never use `build`, `docs`, or `ci` as scopes (they are types). (`types` is a domain scope for Pokémon types, unrelated to commit types.)
- `tooling` and `release` are valid only with the `build` type. `packs` may be used with other types when compendium packs are the subject.
- `webdocs` is for the Docsify documentation site under `docs/` and its dedicated tooling and tests — project-level documentation infrastructure, not a module subsystem. Documentation _content_ about a domain keeps that domain's scope (e.g. `docs(i18n)`).
- `core` is for module-wide lifecycle, entry point, and shared configuration under `src/core/` and `src/main.js`.
- `i18n` is for internationalization as the subject (UI/settings translations, compendium translation, and their tests, fixtures, and specifications), regardless of where the files live. When i18n is the purpose, `i18n` beats `packs`: i18n test compendium sources are `test(i18n)`, not `test(packs)`. Use `packs` when packs are the subject without a translation purpose.
- Capability specs synced into `openspec/specs/` and all other OpenSpec planning artifacts take scope `openspec` per the lifecycle rules below — never a feature scope. OpenSpec harness configuration such as `openspec/config.yaml` remains `chore(agents)`.

### The `agents` scope and the `chore`/`docs` boundary

Use scope `agents` only when the subject is agent infrastructure: `.agents/**`, `AGENTS.md`, agent harness configuration (e.g. OpenCode config), agent skills/scripts, agent memories, and OpenSpec harness setup. Never use it merely because an AI authored ordinary module code; scope follows the subject, not the author. The type then distinguishes configuration from knowledge — file extension is irrelevant, because an `.md` file can be either:

- `chore(agents)` — configuration: normative or procedural content that changes how agents operate by default. Always-loaded instructions, prohibitions, required workflows, skill triggers and `SKILL.md` procedure bodies, harness config files (`.json`, `.jsonc`, `.yaml`), permissions, and agent scripts/tooling. `AGENTS.md` is configuration despite being Markdown; OpenSpec's `config.yaml` is configuration; an agent helper script is configuration/tooling, not documentation.
- `docs(agents)` — knowledge: descriptive context consulted on demand: `.agents/memory.md`, `.agents/memories/**`, research results, schema notes and other references, and descriptive prose inside skills or memories.

Decision test: ask whether the change tells agents _how to work_ (rules, steps, prohibitions, triggers → `chore(agents)`) or tells them _what is known_ (facts, findings, explanations → `docs(agents)`). For a mixed commit, the dominant purpose governs; split genuinely independent concerns instead of forcing one label. Human-facing documentation is not agent infrastructure: an AI-assisted-development section in the README is plain `docs` with no scope.

## Examples

```text
build(tooling): relocate dev dependency configs to .devconfig
build(packs): stop tracking compiled compendium databases
build(release): add production module packaging script
feat(i18n): add initial module internationalization
test(i18n): add compendium test sources
docs(i18n): add compendium i18n prototype specification
chore(agents): add agent instructions and project skills
docs(agents): add agent memory and research notes
chore(agents): add OpenSpec project configuration
refactor(core): establish the new module structure
style: normalize line endings to CRLF across untouched files
```

Incorrect: bare `build:` (missing mandatory scope), `build(build):`, `fix(build):` for a behavior-preserving script rename, `chore(build):` for dependency/toolchain changes (use `build(tooling)`), `test(packs):` for i18n fixtures (use `test(i18n)`), `docs(agents):` for `AGENTS.md` or harness config (use `chore(agents)`).

## OpenSpec Lifecycle Commits

Commits that contain only OpenSpec artifacts — change planning files (`proposal`, `specs`, `design`, `tasks` under `openspec/changes/<name>/`) or synced capability specs under `openspec/specs/` — use type `docs` with scope `openspec`, because they document the spec-driven planning workflow rather than the module itself. `<name>` is always the change name (the unit of work), which may touch several capabilities; never use a capability name here. Use these title patterns:

- Propose: `docs(openspec): propose <change-name> change`
- Update (after `openspec-update-change`): `docs(openspec): update <change-name> <artifact>, <artifact>` — list every affected artifact separated by commas; if the title would exceed 72 characters, use `artifacts` instead.
- Sync (after `openspec-sync-specs`): `docs(openspec): sync <change-name> specs`
- Archive (after `openspec-archive-change`): `docs(openspec): archive <change-name> change`
- Task progress (during apply, for `tasks.md` checkbox updates only): `docs(openspec): record <change-name> task progress`

### Task progress commits

Apply-stage commits that contain only checkbox changes in `openspec/changes/<name>/tasks.md` use the task progress pattern above. Rules:

- Scope is strictly `tasks.md`. If the apply touched any other file under `openspec/`, that is a separate commit classified by its own responsibility (for example `update` for a plan correction). One change per commit.
- When the apply uncovers a needed plan correction: commit the work and task progress up to that point, then the `update` commit, then continue applying.
- Never write this body by hand: run `pnpm run task-progress -- <change-name>` (`.agents/scripts/task-progress.mjs`) and paste its output verbatim. The script diffs `tasks.md` against HEAD, applies the fixed line order (`Marked tasks`, `Unmarked tasks`, `Completed tasks`, `Remaining tasks`, `Overall: <n> of <total> tasks done`) and the set-equality omission rules, and exits non-zero when no tasks changed.

Commits from the apply or verify stages describe the real work and keep their normal type and scope (for example `feat(i18n): ...`); include the change name in the title or body for traceability.

## Selected Commit Script

After the user selects one or more proposals, write the executable commands to `commits.sh` at the repository root (`pokemon5e-foundry-module/`), overwriting any existing file — never append or accumulate. The file is gitignored and is never committed.

Script rules:

- Start with `set -euo pipefail` and `cd "$(dirname "$0")"` so it runs correctly from the repo root regardless of the caller's directory.
- Emit one block per selected commit, in proposal order. Each block stages only that commit's files, then commits:

```sh
git add -- "path/one" "path/two"
git commit -F - <<'EOF'
<type>(<scope>): <title>

<body>
EOF
```

- Derive each commit's file list from the inspected diff; stage exact paths only, never `git add -A`/`git add .`, so unrelated pending changes stay out.
- Quote every path; never emit commands for commits the user did not select.
- Tell the user the file is ready and how to run it: `pnpm run commits:show` to review it in the console, `pnpm run commits:run` to execute all commits in order, and `pnpm run commits:clean` to delete it afterwards. Never execute the script yourself.

## Response

Provide exactly three valid alternatives in a plaintext code block. Precede them with a comparison table (one row per commit part—type, scope, title, body, footer—and one column per alternative). Explain each alternative's type, scope, title, body, and footer individually, then recommend the best fit briefly. After the user selects, follow the Selected Commit Script section.
