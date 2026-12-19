# Result 6 — Pack index, global search, and app diverged

**Original report:** [original-result-06.txt](original-results/original-result-06.txt)  
**Foundry:** 14.371

## Context and goal

Because the `getIndex()` wrapper did not resolve the list/search mismatch, the macro was expanded to snapshot rendered `pack.apps` text and `game.documentIndex.lookup()` alongside the pack index and Actor cache. The user reloaded with English selected, keys disabled, and debug mode enabled, opened the test pack, then ran it.

## Results

- The macro-triggered `getIndex()` call saw an already-indexed pack and prepared dictionary; the backend read again had no index fields.
- The native pack index held English names. The cache grew from zero to five translated Actors with `semanticId` and `_stats` retained.
- The rendered app still contained the pack-title and Actor-name keys before and after the macro.
- `game.documentIndex.lookup()` still returned the five Actors by their keys before and after. `Volt` matched only unrelated Voltorb entries; the key prefix matched the test Actors.
- Pack metadata, interface language, and world Actors were unchanged.

## Conclusion and limit

The pack index and cache were translated, but the rendered app and global search index still exposed keys. The report did not identify the initial index caller or prove how to refresh these states; persisted pack data was not independently inspected.
