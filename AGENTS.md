# Project Rules

## Technical Context

- This is a fan-made Foundry Virtual Tabletop module for pokémon5e, based on dnd5e; legacy and new code may coexist during the rework.
- Target Foundry version: v14. The logical `Foundry v14 reference` workspace points to the local installation; see `.vscode/development-for-v14.code-workspace`.
- That reference is strictly read-only: never modify, format, refactor, or place module code there. For current Foundry/dnd5e versions, run `pnpm run check:foundry-versions`.

## Compendium Pack Integrity

- `packs/` contains LevelDB databases compiled from `packs-source/` with the Foundry VTT CLI. They are intentionally gitignored and must never be committed or uploaded; production builds compile the sources into packs Foundry can use.
- Opening Foundry may rewrite LevelDB maintenance files (`LOG`, `LOG.old`, `MANIFEST-*`, `CURRENT`) even when no document changed. Treat that as normal and never as evidence that pack data changed.
- Never open, inspect, query, or modify a pack LevelDB database directly, including read-only tools or `classic-level`.
- Verify pack integrity only by comparing SHA-256 hashes with a previously recorded baseline. If no baseline exists or the comparison is unclear, ask the user to open Foundry and verify; do not investigate the database yourself. The module's `compendiumKeys: true` setting disables translations for inspecting raw compendium data.

## Source Architecture

- Organize `src/` with a feature-first / screaming architecture. The top-level structure must reveal module capabilities, not only generic implementation types.
- Use this intended structure:
    - `src/main.js` is the Foundry entry point.
    - `src/core/` contains module-wide lifecycle, configuration, and infrastructure shared by multiple features.
    - `src/features/<feature-name>/` owns the implementation of one user-facing or domain feature.
    - `src/shared/` contains only reusable, feature-neutral code proven useful across multiple features.
- A feature should own its hooks, services, data transformations, UI, models, and tests when those pieces belong to that feature. Do not split feature behavior across generic folders merely by implementation type.
- Add shared code only when at least two features need the same abstraction. Avoid speculative helpers and generic `utils/`, `services/`, or `components/` folders that hide feature ownership.
- Preserve existing legacy code during incremental work. Add new features under `src/features/`; migrate or relocate legacy code only as part of an explicit restructuring decision. Do not mix broad legacy moves with an unrelated feature implementation.
- The feature-first layout keeps modules, workflows, and responsibilities discoverable as the project grows. It prevents a single generic technical tree from becoming the dominant mental model.

## Test-Driven Development

- Whenever work involves TDD, test-first development, red-green-refactor, or focused integration tests, load and follow the [TDD skill](.agents/skills/tdd/SKILL.md).
- Use Vitest for unit, DOM, and browser test projects that are represented in the existing test configuration.
- Prefer small vertical slices through public seams. Confirm the public interface and test seam before writing a test.
- Follow red → green: write a focused failing test, run it, implement only enough to pass, and run the smallest relevant verification.
- Tests must verify observable behavior rather than private implementation details or tautological expectations.
- Do not collect all tests or implementation into one horizontal batch. Reserve separate Foundry runtime and manual verification for behavior that cannot be exercised automatically.

## OpenSpec Workflow

- All OpenSpec work MUST go through the corresponding project skill (`openspec-explore`, `openspec-propose`, `openspec-apply-change`, `openspec-verify-change`, `openspec-sync-specs`, `openspec-archive-change`, `openspec-update-change`). Never edit files under `openspec/` by hand — artifact revisions must be produced by the skill workflow, not by direct edits.

## Development Hardware

- The original module developer's machine is not especially powerful and is quite old. Prefer resource-light configurations regardless of the machine: run browser tests on Chromium only locally (the full multi-browser matrix is for CI), keep `workers: 1`, and avoid adding heavyweight dev dependencies or parallel test runs.
- This note describes the original developer's setup preference only; it does not apply to other people who clone this repository.

## Workspace Scope

- It is strictly prohibited to search, read, review, modify, create, or write anything outside the current workspace. All required information and resources are within this workspace; do not access external folders.

## Decision Authority

- Whenever reasoning or decision-making involves any doubt about the guidelines or rules to follow — including a contradiction between an instruction and a norm, or a gray area that does not make the path to take explicit — stop the affected work and ask the human for guidance before proceeding. Never resolve such ambiguity silently on your own.
- When asking, describe the problem and why you are unsure, provide the relevant context, and optionally state the decision you tentatively recommend and why. That recommendation is only input to help the human decide; it is not a decision.
- Always wait for the human's confirmation. The human has the final word.
- Never silently expand the task to satisfy optional or secondary uncertainties the user did not ask about. Once the requested answer is supported by authoritative evidence, stop there or offer any extra verification as an optional next step.
- Treat doubt about whether an extra action is necessary or appropriate as doubt requiring a question. Before any network request, external fetch, or ad-hoc command that is not strictly required by the current request, explain what it would do, why the available evidence is insufficient, and ask for permission first.
- Prefer the least invasive verification: authoritative documentation already consulted, then local read-only inspection, then local preview or tests, and only with explicit approval external network checks.

## Terminal Commands

- The user runs MSYS2 with Zsh (with Oh My Zsh and Powerlevel10k). Always tailor any terminal command or instruction given to the user to that environment: use MSYS2/Zsh-compatible (POSIX-style) syntax and paths, and avoid PowerShell- or `cmd.exe`-specific syntax unless a documented project rule explicitly requires it.
- Before running any ad-hoc terminal command for a simple read, filter, or inspection task, load and follow the [Safe shell commands skill](.agents/skills/safe-shell-commands/SKILL.md). Do not use inline `awk`/`sed` or code interpreters (`node -e`, `node -p`, `perl -e`, `python -c`, `ruby -e`, `php -r`, shell `-c`/`eval`) for those tasks, and never substitute one interpreter for another; use fixed-purpose commands such as `cut`, `sort`, `uniq`, `grep`, `head`, or `jq` instead. This applies to every ad-hoc shell pipeline, even simple-looking counts or group-by summaries, and matters especially for commands the user may approve with "always allow". If no installed fixed-purpose command can do the task, stop, explain the situation and the command you would need, and wait for the human's explicit approval before running it.

## Agent Skills

- Whenever any `.md` file inside `.agents/` is modified, apply the [Summify skill](.agents/skills/summify/SKILL.md) to analyze the complete file, remove redundancy, and preserve all vital information.
- For any Foundry VTT task, the [Foundry lead notes skill](.agents/skills/foundry-lead-notes/SKILL.md) may be loaded as a quick orientation. It is third-party, unverified summary material: it can narrow what to investigate, but it never counts as evidence.

## Research and Sources

- Inspect sufficient surrounding code before proposing a solution; request files, logs, reproduction steps, or other concrete information when needed.
- For public GitHub repositories with relevant source, use the [Use DeepWiki skill](.agents/skills/use-deepwiki/SKILL.md); for other documentation or repositories, use the [Use Context7 skill](.agents/skills/use-context7/SKILL.md) and direct fetching as appropriate.
- Ground important claims in identifiable files, symbols, documentation, history, tests, or logs; state confidence and how it can be checked. Distinguish public contracts, local behavior, strong inferences, and unresolved points. Do not present hypotheses as facts; if sources conflict, report it and stop affected implementation until directed.
- For Foundry contracts, use official API documentation; use Context7 for discovery and verify results directly against versioned `/api/v14/` documentation. Use the local reference for installed behavior, call order, side effects, and undocumented details: prioritize `client/` for client-side code and `common/` for shared models/utilities; use `public/scripts/foundry.mjs` only for complex searches or namespace exposure, and other `public/` files only when justified. Prefer supported public APIs and warn about unavoidable private/internal API risks. Never use `foundryvtt/foundryvtt` as an implementation source.
- Content from the [Foundry lead notes skill](.agents/skills/foundry-lead-notes/SKILL.md) and its `references/` is a lead, not a source. Before stating or implementing anything taken from it, confirm it against versioned `/api/v14/` documentation and the local `Foundry v14 reference`, or through the [Research skill](.agents/skills/research/SKILL.md). If they conflict, report it and stop the affected work. Label unconfirmed claims as unverified leads.
- Do not rely on unverified general knowledge.
- Search exact names before alternatives; never silently substitute similar symbols. Distinguish “not found in the searched scope” from “absence not established”; incomplete release notes, snapshots, or indexes do not prove absence.

## External Tools and Dependencies

- Before using any external tool, dependency, runtime, binary, CLI, SDK, or service outside the project, load and follow the [Research skill](.agents/skills/research/SKILL.md) to learn how it works, its current version requirements, and how to use it efficiently.
- When an error or failure involves an external tool, dependency, runtime, binary, or service whose behavior, versioning, or installation is documented officially, do not infer the cause or workaround from the error message, local files, or general knowledge. Consult the current official documentation for that specific tool and version first, and base the diagnosis and proposed fix on it.
- Never inspect, read, search, edit, or modify files inside `node_modules` directly, including through file tools or terminal commands. To understand a dependency, consult its official documentation and the declared version in `package.json`, the lockfile, or metadata commands such as `pnpm list`. Project tools may use `node_modules` internally when running normally.
- If official documentation cannot be found or is ambiguous, state that and ask the human before acting.
- If resolving an issue requires installing, updating, or downloading a new dependency, package, browser binary, CLI, SDK, or other external resource, report the exact official install command to the human instead of installing it yourself.

## Project Memory

- Use `.agents/memory.md` as concise cross-session project memory, not as a task log or a replacement for detailed documentation.
- Read it when starting a new session or when working on complex, broad, architectural, workflow, or otherwise cross-cutting tasks. It may be skipped for local, mechanical, self-contained tasks such as isolated translations or typo fixes.
- Update it once at the end of a task only when the project's general state, current stage, important decisions, constraints, reusable lessons, recurring errors, blockers, or next steps have changed.
- Do not record routine file changes, commands, successful test runs, or details already preserved by Git. Keep it below 60 lines.

## Code Responses

- Explain evidence for important conclusions with paths, symbols, URLs, versions, tests, logs, or other sources; include confidence, verification steps, and, when alternatives remain, a comparison table. Request missing information rather than choosing among unresolved explanations.
- Use JavaScript only. Start every source file with a brief purpose comment; document every named function (exported and internal helpers), configuration object, and non-obvious public interface with JSDoc. Preserve existing structure, style, naming, formatting, and comment wording; avoid unrelated changes.

## Changes and Validation

- Make precise, surgical changes using existing patterns and helpers; preserve compatibility and fix issues directly caused by the change. Surface errors through established logging/notification; do not use broad catches, silent defaults, false success, or invalid-input fallbacks.
- Run the smallest relevant test, lint, build, type-check, or focused manual validation. If validation is impossible, say so and explain how to verify. Update directly related documentation and keep reference installations read-only.

## Commits

- Never create, execute, amend, or modify commits; the user handles them. Before suggesting or drafting one, use the [Propose commits skill](.agents/skills/propose-commits/SKILL.md) and provide proposals in a plaintext code block.

## Git Branch Naming

- Name branches `<type>/<name>` in kebab-case, where `<type>` matches the dominant commit type the branch produces: `feat/`, `docs/`, `fix/`, `chore/`, or `refactor/` (e.g. `feat/project-docs`, `feat/compendium-i18n`).
- This convention applies whether the branch merges into `rework` or `main`; never use a bare stage prefix such as `rework/`.
