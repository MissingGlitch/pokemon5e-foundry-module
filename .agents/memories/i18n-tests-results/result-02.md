# Result 2 — Translated sheets, untranslated compendium list

**Original report:** [original-result-02.txt](original-results/original-result-02.txt)  
**Foundry:** 14.371

## Context and goal

The prototype translated full Actor reads in memory. This test checked Actor sheets, repeated reads/cache consistency, and the key-display setting.

## Checks and results

- With English data and `compendiumKeys: false`, the macro ran twice without reloading. The first run changed the pack index from keys to English and filled the cache from zero to five translated Actors; the second run left those translated values unchanged.
- Actor sheets showed the translated name and biography. After enabling keys and reloading, the sheet showed literal keys.
- The compendium list still displayed keys. Pack metadata and world Actors remained unchanged, with no console errors reported.

## Conclusion and limit

Document translation, repeated reads, and key override worked, but the list did not follow the translated Actor/index state. This showed that successful document translation alone did not establish UI translation.
