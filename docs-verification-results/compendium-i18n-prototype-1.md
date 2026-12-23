# Verification Result — compendium-i18n-prototype (#1)

- **Date:** 2026-12-22
- **Verified pages:**
    - `docs/for-users/compendium-i18n-prototype.md`
    - `docs/for-developers/compendium-i18n-prototype.md`
- **Overall result:** discrepancies found (not clean)
- **Rule:** `verify-docs` independent-session verification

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

### 1. Internal implementation detail on a `for-users/` page

Page: `docs/for-users/compendium-i18n-prototype.md`

The `verify-docs` requirement and `openspec/changes/project-docs/specs/project-docs/spec.md` (Scenario: Player-facing topic) require `for-users/` pages to describe observable player/game-master behavior without internal implementation detail. The following claims do not meet that requirement:

- **Line 20:** “the public biography (`system.details.biography.public`).”
    - **Evidence:** `src/features/compendium-i18n-prototype/index.js:368-381`; `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/specs/compendium-i18n-prototype/spec.md:11`.
    - **Difference:** `system.details.biography.public` is an internal schema path, not user-observable wording.
    - **Recommended correction:** say “the public biography shown on the Actor sheet”; keep the field path on the developer page.

- **Lines 48–49:** “the same translated values when an already-read Actor is retrieved from the in-memory cache.”
    - **Evidence:** `src/features/compendium-i18n-prototype/index.js:430-437`; `.agents/memories/compendium-i18n/prototype/tests-history/result-10.md:15` and `result-11.md:15`.
    - **Difference:** “in-memory cache” is an implementation concept on a user page.
    - **Recommended correction:** describe the observable behavior, such as reopened/read Actors continuing to show the translated values.

- **Lines 55–58:** “When a translation is missing, or a dictionary entry is not a string, the original literal key remains visible. Dictionary or integration failures are logged to the browser console…”
    - **Evidence:** `src/features/compendium-i18n-prototype/index.js:40-73,337-352`; `.agents/memories/compendium-i18n/CURRENT.memory.md:29`.
    - **Difference:** “dictionary entry is not a string,” “dictionary,” and “integration failures” expose implementation details.
    - **Recommended correction:** keep the observable result (untranslated keys remain visible and failures are reported) without JSON/dictionary data-shape or integration terminology; keep details on the developer page.

- **Lines 68–69:** “no language normalization or fallback is performed.”
    - **Evidence:** `src/features/compendium-i18n-prototype/index.js:33-38`; `.agents/memories/compendium-i18n/CURRENT.memory.md:29`.
    - **Difference:** “normalization” is implementation terminology.
    - **Recommended correction:** phrase the limitation in user terms, e.g. only the selected language is used and no fallback language is applied.

Lower-severity borderline phrases on the same page: line 13 (“in memory”) and line 33 (“exact Foundry interface language code”). The technical detail is already covered appropriately on `docs/for-developers/compendium-i18n-prototype.md:29-46`.

### 2. Unit-test attribution is imprecise

Page: `docs/for-developers/compendium-i18n-prototype.md`, lines 153–155:

> Unit coverage: `tests/unit/compendium-i18n-prototype.unit.test.js` (42 unit tests total, including 35 compendium tests, passed in `.agents/memories/compendium-i18n/prototype/tests-history/validation-3.9.md`).

- **Evidence:**
    - `tests/unit/compendium-i18n-prototype.unit.test.js` currently contains 35 test cases: 31 `it(...)` calls plus one `it.each([...])` with 4 rows at lines 954–959. It is the only file under `tests/unit/`.
    - `.agents/memories/compendium-i18n/prototype/tests-history/validation-3.9.md:10` records “`pnpm run test:unit` — 2 test files, 42 tests passed” without naming files.
    - `.agents/memories/compendium-i18n/prototype/evidence.memory.md:20` records “35 compendium unit tests, 42 total.”
- **Difference:** the historical run had 42 tests across two files, with 35 compendium tests in this file. Placing “42 unit tests total” directly after the single file path implies the named file contains 42 tests and cannot be reproduced from the current tree.
- **Recommended correction:** state explicitly that the historical validation run passed 42 tests across 2 files, including 35 compendium tests in `tests/unit/compendium-i18n-prototype.unit.test.js` (only that file remains in the current tree).

## Checks that passed

- Both pages are in English.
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
