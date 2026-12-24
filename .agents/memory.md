# Project Memory

> This file must never exceed 60 lines. Keep entries concise and current.

## Current Project State

- Incremental internal restructuring is ongoing; the current stage is deciding the module's internal structure before reorganizing folders, files, scripts, and related workflows.
- The module targets Foundry v14. It previously worked with v13, so v13 upgrade behavior may need testing, but v13 is not a supported target.
- A clear workflow for unit, DOM, browser, and end-to-end tests, including failure handling, is still needed.
- The compendium i18n prototype is complete (15/15 OpenSpec tasks) and archived without spec sync; the formal implementation has not started. Results 1–11 trace the path from Babele-style `_getDocuments` translation to Route 1 post-startup repair and Route A pre-seeding `game.data.packs[].index` before `setupGame`. Route A passed clean-load (3.7) and `en`→`es` reload (3.8) verification on 14.371 at five-Actor scale with no errors, no stale values, and persisted pack SST hash unchanged; task 3.9 has 42/42 unit tests and focused lint/format clean.
- Live i18n memory: [CURRENT.memory.md](./memories/compendium-i18n/CURRENT.memory.md). Frozen prototype evidence (results, originals, `_getDocuments` evidence, macro history): [compendium-i18n/prototype/](./memories/compendium-i18n/prototype/). Latest runtime summary: [result-11.md](./memories/compendium-i18n/prototype/tests-history/result-11.md); automated validation: [validation-3.9.md](./memories/compendium-i18n/prototype/tests-history/validation-3.9.md).
- Docsify site (`docs/`, `docs:serve` via `tools/serve-docs.mjs`) and `generate-docs`/`verify-docs` skills exist under OpenSpec change `project-docs`; the first topic (`compendium-i18n-prototype`) is documented and verified clean in `docs-verification-results/compendium-i18n-prototype-2.md`.

## Important Decisions

- Only the final line records when this file was last updated. For detailed session history, consult GitHub commits.
- Use JavaScript only, not TypeScript, and vanilla CSS without preprocessors.
- Never open or inspect pack LevelDB databases directly; verify pack integrity by SHA-256 against a recorded baseline or ask the user to check in Foundry (`AGENTS.md`). LevelDB maintenance files changing on open is normal.
- Never use inline `awk`/`sed` or code interpreters for ad-hoc shell reads, filters, or pipelines; load `safe-shell-commands` first and ask the human with an explanation if no fixed-purpose alternative exists.

## Lessons and Errors to Avoid

- Do not assume the restructuring is the permanent project focus; describe the broader activity and the current stage.
- Do not duplicate complete task lists or agent instructions here.
- Do not turn this file into a session diary.
- Keep planned translation behavior separate from functionality that has actually been implemented.

## Next Steps and Missing Work

- Review the project-specific and generic recommendations for the module's internal structure, then decide, document, and apply it.
- Update `package.json` scripts (including missing `tools/` pack and manifest scripts) and related CI configuration as needed.
- Define the testing workflow and add the relevant guidance to `AGENTS.md`.
- Verify test reports, coverage reports, and Playwright artifacts.
- Evaluate GitHub workflow improvements, including Dependabot and Actions.
- Continue the planned learning about AI-assisted development and related development practices.
- Continue i18n work beyond the prototype (import metadata, semantic catalog, legacy pack migration) separately when planned; see the detailed i18n memories.

Last updated: 2026-12-24
