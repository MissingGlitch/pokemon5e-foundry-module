# Result 7 — `replaceDocument()` refreshed search, `render()` did not refresh the list

**Original report:** [original-result-07.txt](original-results/original-result-07.txt)  
**Foundry:** 14.371

## Context and goal

Result 6 had shown that the translated native pack index and Actor cache coexisted with literal keys in the rendered compendium app and in `game.documentIndex.lookup()`. The verification macro was therefore expanded with a `refreshProbe` section to test, in a controlled runtime check, whether the documented public `DocumentIndex.replaceDocument(translatedActor)` updated global search and whether `CompendiumCollection.render(true)` refreshed an already-open compendium list. The user loaded English data with `compendiumKeys: false` and debug mode enabled, opened the test pack (list showing keys), and ran the macro without further manual checks.

## Checks and results

- Settings were `en`, keys disabled, debug enabled. No errors were reported. The interface language remained `en`.
- Before `replaceDocument()`, `game.documentIndex.lookup()` found no `Voltwhisk`, `Volt` matched only unrelated Voltorb entries, and the five test Actors matched the `Actor` and `POKEMON5E` key queries. After calling `replaceDocument()` on each translated cached Actor, `Voltwhisk` matched, `Volt` included Voltwhisk, and the key matches for `Actor`, `01`, and `POKEMON5E` disappeared (`refreshProbe.replaceDocument.errors: []`).
- `pack.render(true)` alone did not change the rendered list: the `Compendium` app text still contained the pack-title key and the five Actor-name keys before and after (`refreshProbe.render.errors: []`).
- The native pack index stayed translated, pack metadata remained unchanged, and world Actors remained unchanged. `cacheUnchanged: false` reflects the earlier document load growing the cache from zero to five, not a corruption introduced by the refresh probe.

## Conclusion and limit

`DocumentIndex.replaceDocument(translatedActor)` is a working public route to refresh global search, but `render(true)` alone is insufficient for the open compendium list, whose directory tree had been built before translation and remained cached. The next question was how to rebuild that tree. Persisted pack contents were still not independently verified; `packs/` is gitignored, so `git status` cannot prove the compiled pack is unchanged.
