# Result 8 — `initializeTree()` plus render refreshed the compendium list

**Original report:** [original-result-08.txt](original-results/original-result-08.txt)  
**Foundry:** 14.371

## Context and goal

Result 7 confirmed that `DocumentIndex.replaceDocument()` refreshed global search but that `render(true)` alone left the open compendium list stale, because the collection tree had been built before translation. Source inspection showed that `CompendiumCollection._getVisibleTreeContents()` returns `index.contents`, that the tree is built during `Game.setupGame()` before the `setup` hook and cached privately, and that `initializeTree()` exists on the collection and is used by Foundry core but is not listed in the official v14 `CompendiumCollection` or `DocumentCollection` API documentation. With explicit user approval, the macro was extended with a `refreshProbe.treeRender` step that calls `pack.initializeTree()` followed by `pack.render(true)`. The user loaded English data with `compendiumKeys: false` and debug mode enabled, did not open the compendium manually, and ran the macro.

## Checks and results

- Settings were `en`, keys disabled, debug enabled. No errors were reported. The interface language remained `en`.
- `pack.render(true)` alone still left the list showing literal keys, as in result 7.
- `pack.initializeTree()` followed by `pack.render(true)` updated the list: the app text replaced the five literal Actor-name keys with `Calmstream`, `Embercrest`, `Patchshade`, `Sunbud`, and `Voltwhisk`, with `treeRender.initialized: true` and no errors. The pack title remained a literal key because labels are out of scope.
- Because the compendium had not been opened manually, running the macro opened it: the user briefly saw keys, followed a fraction of a second later by the translated names.
- Manual checks confirmed in-compendium search for `Volt` found Voltwhisk and `Ember` found Embercrest, while `01` found nothing. Opening a test Actor showed the translated name and public biography. Closing and reopening the compendium always showed translated names, never the keys.
- Pack metadata, the translated native index, and world Actors remained unchanged. `cacheUnchanged: false` again reflects the earlier cache load from zero to five documents.

## Conclusion and limit

Rebuilding the collection tree through `initializeTree()` and then rendering is a working runtime route to refresh the visible compendium list, complementing `replaceDocument()` for global search. However, this run only proves the manual macro path: `render(true)` also opens a closed compendium, so startup refresh would need to render only already-open applications; `initializeTree()` is undocumented in the v14 API even though Foundry core uses it; and source inspection shows the normal compendium UI uses the index populated from server metadata and does not call `getIndex()`. Integrating that refresh at startup, and independently verifying persisted pack data, remained pending decisions.
