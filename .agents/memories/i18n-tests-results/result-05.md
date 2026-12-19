# Result 5 — `getIndex()` did not refresh the list

**Original report:** [original-result-05.txt](original-results/original-result-05.txt)  
**Foundry:** 14.371

## Context and goal

A wrapper around public `CompendiumCollection.getIndex()` had been added to translate the test pack's native index. The test checked whether that also updated the list, both after opening Actor01 and from a clean run.

## Results

- The observed `getIndex()` call came from the macro; the pack was already `indexed: true` and the dictionary was ready.
- Index names were English before and after the macro. The cache ended with five translated Actors (one to five in the first run; the clean run behaved the same).
- The list still showed keys after the macro and after closing/reopening. `Volt` search found Actor01; `01` did not.
- Interface language, pack metadata, and world Actors remained unchanged; no errors were reported.

## Conclusion and limit

`getIndex()` could expose translated native index names when called, but the report did not show that Foundry's initial list load called it. It also did not yet capture `game.documentIndex` separately.
