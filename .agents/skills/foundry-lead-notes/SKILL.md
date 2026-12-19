---
name: foundry-lead-notes
description: >-
    Third-party, unverified summary of Foundry VTT v14 module development:
    manifests, module sub-types with TypeDataModel, ApplicationV2 sheets, hooks
    and settings, GM-checked queries, dice and message modes, Active Effects,
    status effects, Regions, Scene Levels, packs and world migrations. Load for
    any Foundry task as a quick orientation to decide what to investigate. Never
    a source of truth: every claim must be confirmed against the official
    /api/v14/ docs and the local `Foundry v14 reference`, or via the research skill.
---

# Foundry lead notes (v14, modules)

## Role in this project

- This skill (`foundry-lead-notes`) is a third-party summary. Treat every statement, and everything in its `references/`, as an **unverified lead**, not evidence.
- This is a third-party summary. Treat every statement, and everything in `references/`, as an **unverified lead**, not evidence.
- Use it to orient yourself: learn the likely concepts, names and pitfalls so you can search exactly and avoid pointless exploration.
- Before stating or implementing anything from here, confirm it in versioned `/api/v14/` documentation and in the local `Foundry v14 reference` (`client/` first, `common/` for shared models), or run the research skill. If a source conflicts with this file, report it and stop the affected work.
- Precedence: AGENTS.md > [research skill](../research/SKILL.md) > `foundry-lead-notes`. Project structure, style and conventions win over anything suggested here.
- If `boilerplate/` or `templates/` exist in this folder, they are examples only: never copy them wholesale or adopt their tooling.
- Version numbers, dates and release-specific claims are deliberately omitted. Use `.agents/scripts/check-latest-versions.mjs`.
- Not covered: dnd5e internals. Investigate those separately (DeepWiki skill for the public dnd5e repo).

## Lifecycle (verify)

| Hook    | Typically available                | Typically done here                                                                             |
| ------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `init`  | `CONFIG`, `game.settings.register` | data models, document classes, sheets, settings, `CONFIG.queries`, status effects, change types |
| `setup` | every package has run `init`       | work depending on other packages, enrichers                                                     |
| `ready` | `game.user`, `game.actors`, canvas | migrations, GM-only side effects                                                                |

`game.user` is reportedly not set in `init`. Related: `references/hooks-and-settings.md`.

## Module manifest and sub-types (verify)

- The manifest `id` must match the folder name under `Data/modules/`.
- Sub-types are declared under `documentTypes` without prefix; Foundry reportedly prefixes them with the module id (`hero` becomes `my-module.hero`). Data models and sheets must register with the prefixed name. Related: `references/module-subtypes.md`.
- CSS is loaded through the manifest with `"layer": "modules"`. Related: `references/module-styling.md`.
- A missing `module.json`, stylesheet or lang file reportedly fails silently.

## Data model (verify)

- `TypeDataModel.defineSchema()` provides fields, defaults, validation and inheritance.
- `prepareDerivedData()` computes in memory and must not write to the database.
- `static migrateData(source, options)` reshapes raw data on load and must return it (`super.migrateData`).
- Flags store module data on any document: `doc.setFlag("my-module", "key", value)`.
- Key deletion and replacement reportedly use the operator globals `_del` and `_replace(value)` instead of `"-=key"` and `"==key"`; check `foundry.data.operators`.

Related: `references/document-model.md`, `references/actor-item-classes.md`.

## Applications (verify)

- Windows are built on `HandlebarsApplicationMixin(ApplicationV2)`; sheets on `ActorSheetV2` / `ItemSheetV2` from `foundry.applications.sheets`. AppV1 under `foundry.appv1` is reportedly deprecated.
- Rich text is ProseMirror only. Legacy globals reportedly redirect to namespaced paths until a later version.

Related: `references/application-v2.md`, `references/handlebars-and-templates.md`, `references/accessibility.md`, `references/namespaces.md`.

## Player actions performed by the GM (verify)

Pattern: a player sends a query, the active GM client validates and performs the write. Points to confirm:

- The handler runs with GM rights, so it must check the asking user. In v14 the query handler reportedly receives the asking `User` as second argument; this is **not confirmed as unforgeable in public docs**. Verify in `client/` before trusting it.
- Check with `canUserModify`, `testUserPermission` or a verifiable game rule; bound numbers and allow-list the fields written.
- `game.users.activeGM` picks one GM. Document hooks see the GM as author, not the player.
- Raw sockets need `"socket": true` in the manifest and the event name `module.<id>`; queries reportedly need neither.

Related: `references/sockets-rolls-packs.md`, `references/permissions-and-ownership.md`.

## Dice and chat (verify)

- Always `await roll.evaluate()`.
- Visibility is reportedly a `messageMode` (keys of `CONFIG.ChatMessage.modes`) passed to `Roll#toMessage`; `rollMode` is a legacy alias.
- `getRollData()` must exist for `@` references in formulas to resolve.

Related: `references/dice-system.md`, `references/chat-and-ui.md`.

## Active Effects and status effects (verify)

- Active Effects are reportedly typed documents; changes live in `system.changes` as `{ key, type, value, phase, priority }` with a string `type` (`add`, `subtract`, `multiply`, `override`, `upgrade`, `downgrade`, `custom`). Item effects apply via `actor.allApplicableEffects()`.
- `CONFIG.statusEffects` is reportedly keyed by status id; adding or deleting single entries avoids clobbering other packages.

Related: `references/active-effects-v2.md`.

## Regions, templates and levels (verify)

- Measured Templates are reportedly replaced by Template Regions: `canvas.regions.placeRegion(...)`, `RegionDocument.createTokenEmanation(...)`, and `CONFIG.Region.templateModeConfig` for template mode configuration.
- A Scene reportedly holds `Level` documents; backgrounds, foregrounds and fog live on the Level, not on `scene.background`.

Related: `references/measured-templates.md`, `references/regions-and-grid.md`, `references/scene-levels.md`.

## Compendium packs and migrations (verify)

- Packs are declared in the manifest. Official CLI verbs reportedly are `fvtt package unpack` and `fvtt package pack`. Related: `references/tooling-and-publishing.md`, `references/adventure-documents.md`.
- Migrations rewrite world data irreversibly: run on one client (`game.user === game.users.activeGM`), ask for a world backup first, record progress per step. In this project, also follow the backup skill. Related: `references/data-migration.md`, `references/migration-guide.md`, `references/v14-migration.md`.

## Pitfalls to check (hypotheses, not facts)

1. GM-side handlers that trust the request instead of checking the asking user.
2. Unprefixed module sub-types registering nothing.
3. `rollMode` instead of `messageMode`.
4. Root-level `changes` with numeric modes instead of `system.changes` with string `type`.
5. `"-=key"` / `"==key"` instead of the operators.
6. Treating templates as MeasuredTemplates instead of Regions.
7. Reading `scene.background` instead of the viewed Level.
8. `update()` inside `_preCreate` instead of `this.updateSource()`.
9. Side effects in `_onCreate` / `_onUpdate` on every client without `game.userId !== userId`.
10. Patching core without libWrapper.
11. Setting `compatibility.maximum` without a known break.
12. Hardcoded English instead of `game.i18n.localize`.
13. `keepId: true` on an existing `_id` (reportedly refused in recent builds).

## References (leads; read when the task touches the topic)

`references/v14-migration.md`, `namespaces.md`, `document-model.md`, `module-subtypes.md`, `actor-item-classes.md`, `application-v2.md`, `handlebars-and-templates.md`, `accessibility.md`, `hooks-and-settings.md`, `sockets-rolls-packs.md`, `permissions-and-ownership.md`, `chat-and-ui.md`, `dice-system.md`, `combat-initiative.md`, `combat-and-tokens.md`, `advanced-system-features.md`, `active-effects-v2.md`, `measured-templates.md`, `regions-and-grid.md`, `scene-levels.md`, `canvas-and-pixi.md`, `vision-and-lighting.md`, `audio-and-macros.md`, `data-migration.md`, `migration-guide.md`, `module-styling.md`, `testing-with-quench.md`, `sources.md`.

Ignore system-only references (`system-manifest.md`, `production-patterns.md`, `character-creation.md`, `styling-and-themes.md`) and build or release references unless the task explicitly needs them.
