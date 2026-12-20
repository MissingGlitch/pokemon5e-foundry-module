# Validation 3.9 — Automated checks

**Date:** 2026-12-18  
**Change:** `compendium-i18n-prototype`, task 3.9

Automated checks for the prototype source, tests, and OpenSpec artifacts are recorded separately from the human-verified Foundry runtime results (Results 9–11).

## Passed

- **Unit tests:** `pnpm run test:unit` — 2 test files, 42 tests passed.
- **Focused lint:** ESLint on `src/features/compendium-i18n-prototype/`, `tests/unit/compendium-i18n-prototype.unit.test.js`, `macros/verify-route-a-startup.js`, and `macros/probe-route-a-observations.js` — no errors.
- **Focused formatting:** Prettier check on the same files, `src/features/compendium-i18n-prototype/`, and `openspec/` — all matched files use Prettier style.
- **Syntax and JSON:** `node --check` on the prototype modules, unit test, and macros passed; `module.json`, `package.json`, `lang/en.json`, and `lang/es.json` parsed as valid JSON.
- **OpenSpec:** `openspec validate compendium-i18n-prototype --strict --json` — valid, no issues; `openspec list --json` read `openspec/config.yaml` and reported 15/15 after task 3.9 completion.

## Repository-level limitations (pre-existing, outside the prototype)

- `pnpm run format` fails on pre-existing legacy issues (e.g., `esmodules/` files and an `.hbs` parse error) and still warns on `AGENTS.md` list indentation. The prototype's JavaScript, tests, macros, and OpenSpec files pass focused Prettier checks.
- `pnpm run build` fails because `tools/build-packs.mjs` is missing (`MODULE_NOT_FOUND`); `package.json` `build:packs`/`check:manifest` reference tool scripts not present in the working tree. Pack compilation was not attempted because it would rewrite gitignored `packs/`; syntax and JSON checks cover this source-only prototype instead.
- Full-repository `pnpm run lint` did not complete within the wait window and was stopped; focused ESLint on all changed prototype code passed.
