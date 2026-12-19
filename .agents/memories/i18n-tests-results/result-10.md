# Result 10 — Route A clean-load verification (`en`)

**Original report:** [original-result-10.route-A.txt](original-results/original-result-10.route-A.txt)  
**Foundry:** 14.371  
**Change:** `compendium-i18n-prototype`, task 3.7

## Context and goal

Verify the implemented Route A startup flow from a clean Foundry 14.371 load with `dataLanguage: en`, `compendiumKeys: false`, and `debugMode: true`: capture first index/startup readiness, confirm the native index, compendium list/search, and cached Actors use English, and verify pack data, metadata, semantic IDs, and world documents remain unchanged. The human reloaded the world, ran the read-only `macros/verify-route-a-startup.js` before and after manual UI checks, and reported no console errors.

## Checks and results

- **Clean load and first read:** the bootstrap pack entry was present and its `index` had been consumed by pack construction. Before document loading, `pack.indexed` was `true`, all five native index names were already `Voltwhisk`, `Calmstream`, `Embercrest`, `Sunbud`, and `Patchshade`, `cacheCount` was `0`, the `Compendium` app was unrendered, and the interface language stayed `en`. The first observed backend read had `index: null`, `indexFields: null`, `packIndexed: true`, `dictionaryPrepared: true`, and `compendiumKeysEnabled: false`.
- **Global search before the UI check:** `game.documentIndex.lookup` matched `Voltwhisk` for `Voltwhisk`, included it for `Volt`, and returned no test-pack matches for `Actor`, `01`, or `POKEMON5E`; the world's own `Actor`/`Voltorb` entries remained.
- **Document reads and cache:** `pack.getDocuments()` loaded five Actors; `cacheCount` became 5 with translated English `name` and public biography, unchanged UUIDs and `_stats` (`coreVersion: 14.371`), and all five `flags.pokemon5e.i18n.semanticId` values (`pokemon5e.i18n-test.actor-01`–`05`). Pack index, metadata, global search, and world documents stayed unchanged after the read.
- **Manual checks:** opening the test Actor compendium showed all five translated names; search matched `Volt` and `Ember` and not `01`; closing and reopening kept translated names; Actor sheets showed the translated name and public biography. The pack title label remained a literal key (`POKEMON5E.Compendiums.I18nTestActors`), which is out of prototype scope.
- **Second macro, after manual checks:** the rendered compendium app text contained `Calmstream`, `Embercrest`, `Patchshade`, `Sunbud`, and `Voltwhisk`, plus the literal pack-title label and no literal Actor name keys; `cacheCount` stayed 5; index, metadata, global search, and world documents were unchanged.
- **Checks:** all macro runs reported `worldDocumentsUnchanged: true`, `packMetadataUnchanged: true`, `packIndexUnchanged: true`, and `allTestActorsCached: true`. No console errors occurred.
- **Persisted pack data:** `packs/i18n-test/actors/000018.ldb` kept its pre-run SHA-256 `96f35f5b75651e76a3057fd8d2472450b832fc43689c7ad29177bec6a677978a`; `packs-source/i18n-test/actors/actor-01.json`–`actor-05.json` still contain literal keys and original semantic IDs. Only LevelDB maintenance files (`LOG`, `LOG.old`, `MANIFEST-*`, `CURRENT`) changed, which is normal when Foundry opens packs. The database was not opened directly, and the prototype has no persistence writes.

## Conclusion and limits

Route A is verified on a clean Foundry 14.371 load at five-Actor scale: awaited dictionary preparation and in-memory bootstrap index translation before original `setupGame` produce a translated native index, list/search, and cached Actors without `initializeTree()`, document loads before indexing, or startup rendering. `packs/` is generated and gitignored, so persistence is verified by SST SHA-256 and source inspection rather than Git; never open a pack database directly. Only the five-Actor pack was exercised; final-scale cost remains estimated and the `en`→`es` reload is verified in [result-11.md](result-11.md). Automated validation is recorded separately in [validation-3.9.md](validation-3.9.md).
