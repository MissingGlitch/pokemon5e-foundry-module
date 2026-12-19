# Result 1 — Language and key-setting matrix

**Original report:** [original-result-01.txt](original-results/original-result-01.txt)  
**Foundry:** 14.371

## Context and goal

An early prototype macro read the five Actors in `pokemon5e.i18n-test-actors` and reported their translated fields, cache counts, pack metadata, and world Actor counts. The goal was to check exact data-language selection, `compendiumKeys` priority, and that the Foundry interface language remained unchanged.

## Checks and results

- Tested `foundry` with keys off/on, explicit `en`, `es`, `pt-BR`, and `de` with keys off.
- `foundry` resolved to English because the interface language was `en`; explicit English, Spanish, and Brazilian Portuguese produced their dictionary values.
- With keys enabled or German translations missing, Actor fields remained literal keys.
- Every run left the interface at `en`, reported pack metadata unchanged, and kept the world Actor count at three; the cache grew from zero to five Actors.

## Conclusion and limit

Document reads respected the selected dictionary and key override. The report did not inspect the visible list, pack search, or global search index, so it did not establish whether those surfaces used translated names.
