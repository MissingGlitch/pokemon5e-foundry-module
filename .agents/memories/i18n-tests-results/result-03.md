# Result 3 — First visible mismatch

**Original report:** [original-result-03.txt](original-results/original-result-03.txt)  
**Foundry:** 14.371

## Context and goal

The macro could translate Actors and the native pack index after reading. This run compared the visible compendium and search before/after that activity.

## Checks and results

With English selected and keys disabled, the user opened the test pack while it showed keys, then ran the macro. `indexBefore` contained keys and `indexAfter` contained English names; the cache grew from zero to five translated Actors. The interface remained English, pack metadata and world Actors remained unchanged, and no console errors appeared. The list still showed keys. Search for `Volt` returned Actor01, but `Actor` and `01` did not; the explicit index-request debug message did not appear.

## Conclusion and limit

The index and full Actor reads were translated after the macro, but list/search behavior remained inconsistent. The cold index load was not identified, so this report did not establish when Foundry initially populated the list's data.
