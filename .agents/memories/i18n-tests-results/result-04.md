# Result 4 — Backend read was not the cold index request

**Original report:** [original-result-04.txt](original-results/original-result-04.txt)  
**Foundry:** 14.371

## Context and goal

Debug logging around internal `_getDocuments` was added to investigate why Actor sheets showed translations while the compendium list showed keys. The user opened the test pack before running the macro with English selected, keys disabled, and debug mode enabled.

## Results

- The list showed keys before the macro; no startup messages or errors appeared.
- The first logged backend call was an Actor `get` with no `index` or `indexFields`; the pack was already indexed and the dictionary ready.
- The macro saw keys in `indexBefore` and English names in `indexAfter`; the cache grew from zero to five translated Actors, retaining `semanticId` and `_stats`.
- Pack metadata and world Actors were unchanged. The list still showed keys; `Volt` found Actor01, while `Actor` and `01` did not.

## Conclusion and limit

The captured `_getDocuments` call was a full-document read, not the cold index request. Translating full Actors helped their sheets/cache but did not update the open list; initial index loading remained unobserved.
