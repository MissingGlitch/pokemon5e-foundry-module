# Compendium i18n prototype

> **Prototype notice:** This page documents the archived feasibility prototype
> for compendium internationalization. Its narrow five-Actor scope is historical
> evidence, not the target behavior; the formal implementation has not started
> and will be a new OpenSpec change.

For the player- and game-master-facing overview, see
[For users](../for-users/compendium-i18n-prototype.md).

## Scope and status

The prototype lives in `src/features/compendium-i18n-prototype/` and is
registered from `src/main.js` through `registerCompendiumI18nPrototype()`. It
was produced by the archived change
`openspec/changes/archive/2026-12-20-compendium-i18n-prototype/` and verified
on Foundry v14.371. No dependencies such as Babele or libWrapper are added.

The implementation translates only `pokemon5e.i18n-test-actors` Actor
documents, only the `name` and `system.details.biography.public` fields, and
only the index `name` field. It keeps `_id`, `_stats`,
`flags.pokemon5e.i18n.semanticId`, and all other metadata intact and does not
write to source packs or world documents. Labels, folders, other packs,
document types, fields, and the compendium-to-world import boundary are outside
the prototype.

## Configuration and dictionary resolution

`prepareCompendiumI18n()` in `index.js` reads the world settings
`compendiumKeys` and `dataLanguage`:

- When `compendiumKeys` is `true`, it clears the active dictionary and returns
  without consulting `dataLanguage`; supported fields and index names remain
  literal keys.
- Otherwise, `dataLanguage: 'foundry'` resolves to the exact value of
  `game.i18n.lang`; any other value is used verbatim. The prototype performs no
  language normalization or fallback.
- The selected dictionary is fetched from
  `modules/pokemon5e/lang/<language>.json`, checked for a successful response,
  parsed as JSON, and validated as a non-array object. On any failure the error
  is logged with `console.error`, the active dictionary remains `null`, and keys
  stay visible.

`resolveCompendiumTranslation(value, dictionary)` translates only strings
starting with `POKEMON5E.` that exist as own properties in the dictionary and
whose value is a string; every other value is returned unchanged.

The `init` hook installs the startup integration and both wrappers. The `setup`
hook calls `prepareCompendiumI18n()` only when Route A did not already prepare
the dictionary during startup, avoiding duplicate preparation.

## Route A startup integration

Foundry v14 populates `pack.index` from `game.data.packs[].index` metadata
during pack construction and builds the collection tree during
`Game#setupGame()` before the `setup` hook runs; normal compendium UI does not
call `getIndex()` because the pack is already indexed. Wrapping document reads
alone therefore cannot translate the initial native index, cached tree, or
global search.

`installRouteAStartup()` in `route-a-startup.js` wraps the documented async
`foundry.Game.prototype.setupGame`. The wrapper:

1. awaits `prepareDictionary()` (errors are logged and startup continues);
2. if a dictionary is available, calls `translateBootstrapPackIndex()` on
   `this.data.packs`;
3. calls the original `setupGame` with the original `this` and arguments and
   awaits it, preserving its result and errors.

`translateBootstrapPackIndex()` locates the test pack by `id` or `name`
(`pokemon5e.i18n-test-actors` or `i18n-test-actors`, with
`package`/`module`/`packageName` either absent or `pokemon5e`), requires an
array `pack.index`, and maps each entry to a shallow copy with a translated
`name` only when the resolver changes it. Incompatible metadata is reported
with `console.error` and leaves the original startup path running.

Because the bootstrap index metadata is translated in memory before the
original `setupGame`, Foundry's normal startup builds the translated native
index, collection tree, and global search without `initializeTree()`, document
loads, or rendering. The earlier diagnostic probe in `route-a-probe.js` is
kept for historical reference and is no longer imported by `index.js`.

## Document read wrapper

`index.js` wraps the internal `CONFIG.DatabaseBackend._getDocuments` method
with signature `(documentClass, operation, user)`. This is not a documented
public extension point. The wrapper:

- calls the original method with the original `this` and arguments;
- returns the result unchanged when `compendiumKeys` is enabled or no dictionary
  is active;
- reports a non-array result as incompatible and returns it unchanged;
- otherwise transforms results through `transformTestActorDocuments()`, handling
  promise and synchronous results alike.

`transformTestActorDocuments()` applies only when `documentClass.documentName`
is `Actor` and `operation.pack` is `pokemon5e.i18n-test-actors`. For index
requests (`operation.index === true`) it shallow-copies entries whose `name`
changes. For full reads it requires `documentClass.fromSource`, shallow-copies
each Actor source via `translateActorFields()` (`document.toObject()`), and
reconstructs Actors with
`documentClass.fromSource(source, { pack: operation.pack })`. Reconstruction
errors are logged and the original documents are returned.

The wrapper preserves the original result shape and errors: it calls the
original once, forwards arguments and `this`, and propagates rejections from
the original call. Duplicate installation is prevented with a `WeakSet` per
target and a `Reflect.set` verification after patching.

## Native index wrapper

The prototype also wraps the public
`CompendiumCollection.prototype.getIndex()`. It calls the original method,
then—only for the test pack's Actor collection, when key display is off and a
dictionary is active—translates each index entry's `name` with
`index.set(id, { ...entry, name })`, preserving the native collection, entry
IDs, and other metadata. A missing `set` method or non-array `contents` is
reported as an incompatible native index and returned unchanged. Entries
without a usable string ID are reported and skipped. Promise and synchronous
results are both handled.

## Fallback route and risks

Route A was selected after runtime validation on Foundry v14.371. The evaluated
fallback, Route 1, translated the existing `pack.index`, called the undocumented
`pack.initializeTree()`, rendered only already-open pack apps (because
`render(true)` opens closed compendiums), and refreshed global search through
`DocumentIndex.replaceDocument()` per translated document or Babele-style
clearing of `DocumentIndex.trees`/`uuids` followed by `index()`. It was not
adopted because refreshing all final packs by loading documents is expensive
and the clearing behavior is undocumented.

Known caveats:

- `_getDocuments` is internal Foundry API, and `game.data.packs[].index` shape
  and `Game#setupGame()` ordering are undocumented; the wrappers guard for
  unavailable or incompatible targets and report failures explicitly.
- Route A mutates in-memory bootstrap metadata and depends on wrapper ordering,
  async behavior, and error preservation.
- Direct patching without libWrapper gives up managed chaining, ordering,
  conflict detection, and diagnostics; other wrappers may coexist only if they
  preserve the chain, and coexistence with another wrapper has not been tested
  in the prototype.
- Final-scale cost (800+ move Items, 1000+ Pokémon Actors, and classic items) is
  estimated, not measured. At five-Actor scale the prototype measured about
  52 ms for dictionary preparation and under 1 ms for the metadata pass across
  32 packs.
- Labels, folders, import metadata, and semantic catalog behavior remain
  unimplemented; the formal implementation will make its own decisions.

## Verification evidence

- Unit coverage: the historical validation run in
  `.agents/memories/compendium-i18n/prototype/tests-history/validation-3.9.md`
  passed 42 tests across 2 test files, including 35 compendium tests in
  `tests/unit/compendium-i18n-prototype.unit.test.js`; only that compendium test
  file remains in the current tree.
- Foundry v14.371 runtime reports:
  `.agents/memories/compendium-i18n/prototype/tests-history/result-01.md`
  through `result-11.md`, with original console captures in
  `original-results/`. Results 9–11 cover Route A, the clean load, and the
  `en` → `es` reload.
- Persisted pack contents were verified independently by SHA-256 comparison
  against a recorded baseline in Result 10; `packs/` remains gitignored and is
  never opened directly.
