# Proposal

## Why

The module needs evidence that Foundry v14 compendium documents and their native runtime index and cache can consistently expose the selected data language without changing persisted source packs or world documents. A narrow prototype will verify cold index loading, translated document caching, and refresh behavior when the data language changes.

## What Changes

- Add guarded manual integrations around `CONFIG.DatabaseBackend._getDocuments` and `CompendiumCollection.getIndex()`.
- Prepare the selected compendium data language during Foundry startup.
- Implement the selected Route A startup integration: pre-seed matching `game.data.packs[].index` metadata within a guarded async `Game#setupGame` wrapper; Route 1 (`initializeTree()`, open-app rendering, global-search replacement) was evaluated and retained as fallback.
- Translate the test Actor pack in memory for `name` and `system.details.biography.public`, with the approved index name and cached documents reflecting the same language.
- Ensure the first index load and the compendium list/search do not retain literal keys when translations are available.
- Preserve the active Foundry interface language and leave untranslated keys visible.
- Keep all other packs, document types, fields, index metadata, labels, folders, imports, and world documents outside this prototype.
- Verify that changing the data language and reloading the world does not leave the previous language in the native index or document cache; add explicit refresh behavior only if Foundry does not rebuild that state.
- Report incompatible targets, invalid dictionaries, and translation failures explicitly.

## Capabilities

### New Capabilities

- `compendium-i18n-prototype`: In-memory translation of one test Actor pack using the configured data language.

### Modified Capabilities

- None.

## Impact

- Affected runtime modules: core hooks, settings consumption, and a new compendium translation integration.
- Affected Foundry APIs: internal `CONFIG.DatabaseBackend._getDocuments`, public `CompendiumCollection.getIndex()`, and the selected Route A startup integration: guarded async `Game#setupGame` with in-memory `game.data.packs[].index` metadata (runtime-validated at five-Actor scale; implemented in `route-a-startup.js`). Route 1 with undocumented `CompendiumCollection.initializeTree()`, public `DocumentIndex.replaceDocument()`, and open-app rendering remains the fallback.
- Affected test pack: `pokemon5e.i18n-test-actors`, Actor documents and the approved `name` index field only.
- Affected runtime state: the native compendium index and cached Actor documents reflect the selected data language.
- Affected dictionary data: `lang/en.json`, `lang/es.json`, and `lang/pt-BR.json` when test keys are present.
- No dependencies such as Babele or libWrapper are added.
- Persisted source packs and world documents are not modified by this prototype.
