# Memory: Foundry Pack Source JSON

> Guidance for authoring JSON source documents and compiling them into Foundry compendium packs in this project. Read when preparing or building pack-source data, regardless of document type.

## Scope and versions

- Covers source requirements, `@foundryvtt/foundryvtt-cli` packing behavior, and the difference between serialization and Foundry document validation.
- The project targets Foundry v14; check `package.json` and `pnpm-lock.yaml` for the installed CLI version. The evidence here was verified with CLI **3.0.5**.
- Document schemas depend on both core and active system versions. Verify each document type against those exact versions.

## Source documents and `_key`

- Every top-level JSON source file needs a valid `_key`; without it, the CLI parses but silently skips the file and does not derive `_key` from `_id`.
- Use the document collection and stable ID in the key:

    ```json
    "_key": "!actors!example-actor"
    "_key": "!items!example-item"
    "_key": "!journal!example-journal"
    ```

- These collections map to `Actor`, `Item`, and `JournalEntry`. Keep the key's ID segment consistent with `_id`.
- `_key` is CLI metadata, removed when writing the document to the pack; it is not a Foundry document field.
- `module.json` declares the pack's document type (for example, `Actor`); a document's `type` is its subtype where supported (for example, `npc`).
- Filenames do not define identity. The CLI scans `.json` files in the input directory, not subdirectories unless `--recursive` is intentionally used.

## Foundry document identity fields

- `_id` is the persisted string Document ID; the public `id` getter returns `_id` (`document.id === document._id`).
- Foundry v14 `DocumentIdField` requires exactly 16 ASCII alphanumeric characters:

    ```regex
    /^[a-zA-Z0-9]{16}$/
    ```

    Hyphens, underscores, punctuation, spaces, slashes, and Unicode are invalid. `_id` may be `null` only before assignment or persistence; saved documents need a valid non-null ID.

- Foundry can generate IDs for some creation paths. For source JSON, prefer `foundry.utils.randomID(16)` or omit `_id` only when the target path is known to generate and retain one.
- Conversion may cast a non-empty value to `string`, but `_validateType()` still rejects invalid IDs. Do not rely on casting or numeric IDs.
- `_id` is unique within its collection and supports lookup and updates. It is distinct from `uuid`, the globally resolvable document location used by `fromUuid()` and `fromUuidSync()`. A world Actor with `_id` `"AbCd1234EfGh5678"` has base UUID `"Actor.AbCd1234EfGh5678"`; Foundry adds embedded or compendium context as applicable.
- Do not use `identifier` (system/game-model data, such as `system.identifier`) in place of `_id`. `_key` does not replace `_id`; Foundry validates `_id` when instantiating documents.

Examples:

```text
"AbCd1234EfGh5678" -> valid
"minActorTest0001" -> valid: exactly 16 ASCII alphanumeric characters
"pikachu"          -> invalid: too short
"i18n-test-actor-01" -> invalid: wrong length and unsupported characters
"actor_01"         -> invalid: underscore
```

## Compile command

Run from the project root:

```powershell
pnpm exec fvtt package pack <compendium-name> --inputDirectory <source-directory> --outputDirectory <packs-parent-directory>
```

Example:

```powershell
pnpm exec fvtt package pack actors --inputDirectory ".\packs-source\i18n-test\actors" --outputDirectory ".\packs\i18n-test"
```

The CLI joins the compendium name to `--outputDirectory`, producing `packs/i18n-test/actors`. Match the output path and document type to the pack entry in `module.json`.

- Check options with `pnpm exec fvtt package pack --help`; relevant options include `--inputDirectory`, `--outputDirectory`, `--recursive`, `--yaml`, and `--nedb`. LevelDB is the default.
- For package defaults, use `pnpm exec fvtt package workon <package-id> --type Module`; the CLI uses `packs/` and the pack's `_source` directory.
- `--compendiumType` is for NeDB operations; use `--nedb` to select NeDB and do not switch formats casually.
- Close Foundry before packing LevelDB. The CLI probes `LOCK` by opening it with write access: `EBUSY` means another process holds the lock, so packing aborts and reports that the pack is in use. The file's mere presence does not mean it is actively locked; `ENOENT` is treated as unlocked. If locked, close Foundry and retry; do not delete `LOCK` to bypass the check.

## What compilation does

- In CLI 3.0.5, `pnpm exec fvtt package pack` calls `compilePack`: it discovers and parses source files, requires `_key`, maps its collection, serializes records to LevelDB, handles registered embedded-document hierarchies, detects duplicate keys, and compacts the database.
- Malformed JSON or duplicate keys cause a packing error. LevelDB output is synchronized to the source set, so existing records not written from current sources are removed. Check source coverage and the target path first.
- Compilation does **not** instantiate Foundry Documents, validate core/system schemas, fill model defaults, run migrations, or validate every `_id`. Success only proves the CLI processed and stored the records.

## Document validity and minimal fields

- Required and optional fields come from the Foundry core and active system schemas, not the CLI. Do not infer that a field can be omitted because it is absent from one export or compilation succeeds; distinguish exported defaults from required fields.
- Use exact-version schemas and real exports as evidence, then load/import the compiled pack in the target Foundry and system versions. Inspect warnings, validation failures, document display, and import behavior.
- Keep document-type metadata appropriate. For Actors, the working hypothesis below is the only explicit exception to the evidence-first rule for omitting fields; it does not apply to Items, JournalEntries, or other types.

## Actor-only working hypothesis (explicit exception)

- **Working assumption, not a verified requirement:** start Actor source JSON with only `_key`, `_id`, `name`, and `type` (currently testing `npc`); add fields only when an actual failure shows they are needed.
- The suspicion comes from successful imports on Foundry v14.371/dnd5e 6.1.2: one JSON had partial `system.details.biography.public`; another had only `_id`, `name`, and `type`. Both were imported into existing NPCs, the latter a blank NPC created in Foundry. Neither test covered new Actor creation or compendium import.

## Project evidence and references

- Installed versions: [`package.json`](../../package.json) and [`pnpm-lock.yaml`](../../pnpm-lock.yaml); recorded CLI version: 3.0.5.
- Test packs and manifests: [`packs-source/`](../../packs-source/) and [`module.json`](../../module.json).
- Official CLI documentation: [README at tag 3.0.5](https://github.com/foundryvtt/foundryvtt-cli/blob/3.0.5/README.md).
- Packing implementation: [`compilePack`](https://github.com/foundryvtt/foundryvtt-cli/blob/3.0.5/lib/package.mjs#L258), [`compileClassicLevel`](https://github.com/foundryvtt/foundryvtt-cli/blob/3.0.5/lib/package.mjs#L339), and `findSourceFiles` in the same file.
- Command paths and `package pack` handler: [`commands/package.mjs` at tag 3.0.5](https://github.com/foundryvtt/foundryvtt-cli/blob/3.0.5/commands/package.mjs).
- Foundry v14 APIs: [`ActorData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.ActorData.html), [`DocumentIdField`](https://foundryvtt.com/api/v14/classes/foundry.data.fields.DocumentIdField.html), and [`Document`](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html). The project's [`document-actor.memory.md`](./foundry-schemas/document-actor.memory.md) covers Actor schemas for Foundry v14.371/dnd5e 6.1.2; respect that version scope.

## Pending project command

- Add or confirm a `package.json` script for compiling pack-source JSON with `pnpm run`, then document its exact command and usage here.
- `build:packs` is declared in `package.json`, but `tools/build-packs.mjs` was absent when this memory was updated. Do not assume the script works; document it here if it becomes available or is selected.

## Confidence and limitations

- **High confidence:** `_id` validation and its distinction from `id`/`uuid`; CLI 3.0.5 command, `_key` handling, file discovery, LevelDB writing/synchronization and lock check; serialization versus document validation. Verified against Foundry v14.371 source/API and installed CLI help and source.
- **Unresolved by CLI evidence:** minimum valid source fields for each Foundry/system document model. Verify against versioned schemas and by testing in Foundry.
