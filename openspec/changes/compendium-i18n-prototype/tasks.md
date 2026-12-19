# Tasks

## 1. Prototype Translation Plumbing

- [x] 1.1 Write focused Vitest red tests for wrapper installation, duplicate registration, and original-target preservation; implement the minimal guarded wrapper during `init`, verify the tests turn green, and then run the smallest relevant unit check.
- [x] 1.2 Write Vitest red tests for setup-time `foundry`, exact regional codes, missing or invalid dictionaries, and key-display priority; implement the minimal setup resolution and loading behavior, verify the tests turn green, and then run the smallest relevant unit check.
- [x] 1.3 Write Vitest red tests for `POKEMON5E.*` string substitution, missing keys, non-string values, plain text, and non-key strings; implement the minimal pure resolver, verify the tests turn green, and then run the smallest relevant unit check.

## 2. Test Pack Transformation

- [x] 2.1 Write Vitest red tests for scope filtering of pack `pokemon5e.i18n-test-actors`, Actor documents, and the two approved field paths; implement only the document allowlist, verify other packs, types, and fields remain untouched, and leave index-result handling for task 3.4.
- [x] 2.2 Write Vitest red tests for detached-data transformation and Actor reconstruction with pack context; implement the minimum reconstruction behavior, verify identifiers, flags, semantic IDs, `_stats`, and unrelated fields remain intact, and run the relevant unit check.
- [x] 2.3 Extend the Vitest wrapper tests with success, rejection, and incompatible-target cases, write the failing expectations first, implement only the required wrapper behavior, and verify original arguments, `this`, asynchronous behavior, result shape, and errors are preserved.

## 3. Prototype Verification

- [x] 3.1 Add focused unit coverage for `en`, `es`, `pt-BR`, `foundry`, and incomplete dictionaries, and verify `pnpm run test:unit` passes.
- [x] 3.2 Prepare a Foundry v14.371 verification macro or instructions only after 3.1 passes, ask the human to open a world with the development module, run the specified actions, and provide the relevant console output and observations; do not mark this task complete or continue runtime verification until the human responds.
- [x] 3.3 From the human-provided Foundry observations, verify that opening test Actors displays approved translations and keys according to settings while the interface language remains unchanged, and record any limitation or mismatch.
- [x] 3.4 Write focused failing Vitest cases for plain index results from the test Actor pack, including translated `name`, key-display override, missing translations, and unchanged index metadata; implement the smallest validated path that ensures the initial native index is translated and run the relevant unit check.
- [x] 3.5 Probe Route A on Foundry 14.371: with dictionary preparation awaited before the original method, wrap documented async `Game#setupGame`, confirm the test pack entry in `game.data.packs` has an `index`, translate its `name` entries in memory before calling original `setupGame`, and verify the compendium list, in-pack search, global search, and Actor sheets use translated values without `initializeTree()`, document loading, or render; record metadata/error preservation and cost, compare with the `initializeTree()` route, and obtain the user's route decision before implementing startup refresh.
- [x] 3.6 Implement the selected startup route with focused Vitest red tests first: for Route A, translate matching `game.data.packs[].index` metadata entries before setup and verify wrapper preservation and errors; for Route 1, translate the existing `pack.index` and verify guarded tree/open-app render/global-search refresh behavior and error handling; run the smallest relevant unit check.
- [x] 3.7 From a clean Foundry 14.371 load, verify the route-selected startup flow: capture the relevant first index/startup path and dictionary readiness, verify the native index, compendium list/search, and cached Actor documents use the selected language, and verify persisted source pack data, metadata, semantic IDs, and world documents remain unchanged.
- [x] 3.8 Change the data language from `en` to `es`, reload the world, and read the test Actors; verify the native index and cache contain Spanish values only, adding and rechecking targeted refresh behavior only if normal reload leaves stale values.
- [x] 3.9 Run relevant formatting, lint, unit, and build validation, and document automated checks separately from human-verified Foundry runtime behavior.
