# Result 9 — Route A pre-seeded bootstrap index before `setupGame`

**Original report:** [original-result-09.route-A.txt](original-results/original-result-09.route-A.txt)  
**Foundry:** 14.371

## Context and goal

The Route A startup integration wraps the documented async `Game#setupGame`, awaits dictionary preparation, translates matching `game.data.packs[].index[].name` entries in memory, and then calls the original `setupGame`. Normal startup should build the translated native `pack.index`, collection trees, and global search without calling `initializeTree()`, loading documents, or rendering. A guarded probe (`route-a-probe.js`) was installed during `init` only when `localStorage['pokemon5e.routeAProbe'] === 'true'`; the user enabled it, loaded English data with `compendiumKeys: false` and `debugMode: true`, reloaded the world, and ran the read-only `macros/probe-route-a-observations.js` before and after manual UI checks.

## Checks and results

- **Startup probe:** the wrapper installed on `Game#setupGame`; dictionary preparation took 52 ms and the bootstrap translation pass took 0 ms across 32 packs. The test pack entry was found with `id: "pokemon5e.i18n-test-actors"`, `name: "i18n-test-actors"`, `type: "Actor"`, and `index` with five entries. All five names changed from `POKEMON5E.I18nTest.Actors.Actor0N.Name` to `Voltwhisk`, `Calmstream`, `Embercrest`, `Sunbud`, and `Patchshade`; `unchangedNonNameMetadata: true`. The original `setupGame` completed in 2414 ms and no errors occurred.
- **First macro, before opening the compendium:** `pack.indexed: true`; all five native index names were already translated; `cacheCount: 0`; `packApps` contained one `Compendium` app with `rendered: false`; interface language stayed `en`; the world had the same three Actors. Global search found `Voltwhisk` for `Voltwhisk`, included it in `Volt`, and returned no test-pack matches for `Actor`, `01`, or `POKEMON5E`. The bootstrap test pack entry remained present and its `index` had been consumed by pack construction.
- **Manual checks:** opening the test Actor compendium showed all five translated names and the expected search behavior (`Volt` and `Ember` matched, `01` did not); closing and reopening kept the translated list. Opening an Actor triggered the first backend read with `dictionaryPrepared: true` and `packIndexed: true`, and the sheet showed the translated name and public biography.
- **Second macro, after opening an Actor:** the `Compendium` app was rendered and its text contained `Calmstream`, `Embercrest`, `Patchshade`, `Sunbud`, and `Voltwhisk`; `cacheCount: 1` held translated `Voltwhisk` with its biography, `semanticId`, `_stats`, and UUID. The pack index, global search results, pack metadata, and world Actors were unchanged.
- No errors were reported during the full run.

## Conclusion and limit

Route A is runtime-validated on Foundry 14.371 at the five-Actor scale: the bootstrap `game.data.packs[].index` exists before `setupGame`, and pre-seeding it translated the native index, collection tree, global search, and visible compendium list without `initializeTree()`, document loads, or render. The probe cost one awaited dictionary fetch (52 ms) and one in-memory metadata pass (under 1 ms measured); only index names changed, and the original `setupGame` completed normally with its error behavior preserved. This is cheaper than Route 1's document-based global-search refresh at final scale.

Limits: only the five-Actor test pack was measured, not final packs (800+ moves, 1000+ Pokémon, classic items); the bootstrap metadata shape is undocumented; the probe used an opt-in `localStorage` flag; the measured `setupGame` duration is normal startup time, not added overhead; and persisted source pack contents were not yet independently verified in this result (later covered in [result-10.md](result-10.md) via the compiled SST hash and source inspection). The user selected Route A, and task 3.6 implemented it in `src/features/compendium-i18n-prototype/route-a-startup.js` with focused unit tests. Clean-load verification (task 3.7) is recorded in [result-10.md](result-10.md).
