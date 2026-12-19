# Result 11 — Route A reload verification (`en` → `es`)

**Original report:** [original-result-11.route-A.txt](original-results/original-result-11.route-A.txt)  
**Foundry:** 14.371  
**Change:** `compendium-i18n-prototype`, task 3.8

## Context and goal

Verify that changing the configured data language from `en` to `es` and reloading the world rebuilds the test pack's native index and document cache with Spanish values only, with no stale English translations. The human set `dataLanguage: es`, kept `compendiumKeys: false` and `debugMode: true`, reloaded the world, ran the read-only `macros/verify-route-a-startup.js` before and after manual UI checks, and reported no console errors.

## Checks and results

- **Clean reload and index:** with interface language still `en` (independent of data language), the bootstrap entry was present and its `index` consumed. Before any Actor read, `pack.indexed` was `true`, all five native index names were already Spanish: `Chisporrostro`, `Cintaserena`, `Crestabrasa`, `Brotesol`, `Sombrazurcida`; `cacheCount` was `0`; the `Compendium` app was unrendered; pack metadata and world documents were unchanged. The first observed backend read had `index: null`, `indexFields: null`, `packIndexed: true`, `dictionaryPrepared: true`, and `compendiumKeysEnabled: false`.
- **Global search before UI:** `game.documentIndex.lookup` matched `Chisporrostro` for `Chisp` and `Chisporrostro`, `Crestabrasa` for `Cresta` and `Crestabrasa`; English `Voltwhisk` returned no test-pack match, and neither did `01` or `POKEMON5E`. World entries for `Actor` and `Voltorb` remained.
- **Document reads and cache:** `pack.getDocuments()` loaded five Actors; `cacheCount` became 5 with Spanish `name` and public biography, unchanged UUIDs and `_stats` (`coreVersion: 14.371`), and all five `flags.pokemon5e.i18n.semanticId` values (`pokemon5e.i18n-test.actor-01`–`05`). Pack index, metadata, global search, and world documents stayed unchanged.
- **Manual checks:** the compendium list showed Spanish names; search matched `Som` and `Cin` and did not match `01`; closing and reopening kept Spanish names; Actor sheets showed the Spanish name and public biography. The pack title remained the out-of-scope literal key.
- **Second macro, after manual checks:** index, cache, semantic IDs, UUIDs, `_stats`, and search lookups remained Spanish and unchanged; `cacheCount` stayed 5; all checks were true. No stale English translation was found in the active index or cache, and no console errors occurred.
- **Checks:** `worldDocumentsUnchanged`, `packMetadataUnchanged`, `packIndexUnchanged`, and `allTestActorsCached` were `true` on both runs.

## Conclusion and limits

Normal world reload after `en` → `es` fully rebuilds the test pack's native index and cache with Spanish values only; no targeted refresh or cache clearing was needed. This reinforces that Route A's startup metadata translation and document wrapper follow the configured data language across reloads. Only the five-Actor test pack was exercised; final-scale cost and the undocumented `game.data.packs[].index` shape remain caveats. Automated validation is recorded separately in [validation-3.9.md](validation-3.9.md).
