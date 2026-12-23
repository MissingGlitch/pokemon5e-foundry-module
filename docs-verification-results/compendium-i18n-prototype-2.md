# Verification Result — compendium-i18n-prototype (#2)

- **Date:** 2026-12-22
- **Verified pages:**
    - `docs/for-users/compendium-i18n-prototype.md`
    - `docs/for-developers/compendium-i18n-prototype.md`
- **Overall result:** clean
- **Rule:** `verify-docs` independent-session verification
- **Previous result addressed:** `docs-verification-results/compendium-i18n-prototype-1.md`

## Inputs consulted

- OpenSpec artifacts:
    - `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/proposal.md`
    - `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/design.md`
    - `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/tasks.md`
    - `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/specs/compendium-i18n-prototype/spec.md`
    - `openspec/changes/project-docs/specs/project-docs/spec.md`
- Memories:
    - `.agents/memory.md`
    - `.agents/memories/compendium-i18n/CURRENT.memory.md`
    - `.agents/memories/compendium-i18n/README.md`
    - `.agents/memories/compendium-i18n/prototype/evidence.memory.md`
    - `.agents/memories/compendium-i18n/prototype/tests-history/README.md`
    - `.agents/memories/compendium-i18n/prototype/tests-history/result-01.md`–`result-11.md`
    - `.agents/memories/compendium-i18n/prototype/tests-history/validation-3.9.md`
    - `.agents/memories/compendium-i18n/prototype/macro-history/README.md`
    - `.agents/memories/project-docs/docsify-verified-facts.memory.md`
- Implementation and supporting files:
    - `src/main.js`
    - `src/features/compendium-i18n-prototype/index.js`
    - `src/features/compendium-i18n-prototype/route-a-startup.js`
    - `src/features/compendium-i18n-prototype/route-a-probe.js`
    - `src/core/config/settings.js`
    - `src/core/config/constants.js`
    - `src/core/hooks/init.js`
    - `src/core/hooks/i18n.js`
    - `module.json`
    - `lang/en.json`, `lang/es.json`, `lang/pt-BR.json`, and the other `lang/*.json` files
    - `packs-source/i18n-test/actors/actor-01.json`
    - `tests/unit/compendium-i18n-prototype.unit.test.js`
    - `.gitignore`
    - `docs/index.md`, `docs/_sidebar.md`, `docs/for-users/index.md`, `docs/for-developers/index.md`

## Discrepancies

None.

## Previous findings resolved

- **Internal implementation detail on `docs/for-users/compendium-i18n-prototype.md`:** resolved. The page now uses observable wording: public biography shown on the Actor sheet (line 19), reopened/viewed Actors (lines 47–48), translations unavailable or failing to load/apply (lines 53–56), no fallback language (lines 66–67), and importing compendium entries into the world (lines 68–70). It no longer mentions `system.details.biography.public`, the in-memory cache, dictionary entries, integration failures, or language normalization.
- **Unit-test attribution on `docs/for-developers/compendium-i18n-prototype.md`:** resolved. Lines 153–157 now state that the historical validation run passed 42 tests across 2 test files, including 35 compendium tests in `tests/unit/compendium-i18n-prototype.unit.test.js`, and that only that compendium test file remains in the current tree. This matches `validation-3.9.md:10`, `evidence.memory.md:20`, and the 35 test cases in the current file.

## Checks that passed

- Both pages are in English.
- `for-users/` describes observable player/game-master behavior without internal implementation detail; `for-developers/` claims match the current implementation and artifacts.
- The paired slug `compendium-i18n-prototype` exists in both sections, and each page links to its counterpart (`docs/for-users/compendium-i18n-prototype.md:7-8`, `docs/for-developers/compendium-i18n-prototype.md:8-9`).
- Both pages appear under the correct sections in `docs/_sidebar.md:5-11` and in the section indexes.
- Prototype notice, archived-change reference, Foundry v14.371 verification evidence, no Babele/libWrapper addition, and five-Actor scope match the archived artifacts and current source.
- Developer-page implementation claims match `src/features/compendium-i18n-prototype/index.js`, `route-a-startup.js`, and `route-a-probe.js`: settings resolution, dictionary validation, resolver rules, hook installation, Route A startup wrapper, `_getDocuments` wrapper, `getIndex` wrapper, guards, duplicate-install protection, and error/result preservation.
- Route A validation, clean English load, `en` → `es` reload, 52 ms/under-1 ms timings, and SHA-256 persistence verification match `result-09.md`, `result-10.md`, `result-11.md`, and `CURRENT.memory.md`.
- `route-a-probe.js` exists and is tracked, and is no longer imported by `index.js`.
- User-page runtime and scope statements (translated list/search/sheet values, no interface-language change, key-display override, supported languages, literal pack label) are supported by the runtime memories and `lang/{en,es,pt-BR}.json`.
- No normative OpenSpec requirement text is restated as the documentation’s own contract.

## Unresolved questions

None.
