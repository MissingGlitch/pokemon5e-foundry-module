# Actor Schema Overview: Foundry v14 + dnd5e 6.1.2

## Scope and sources

Objective: document the `Actor` schema for Foundry **v14.371** and dnd5e
**6.1.2**, tag [`release-6.1.2`](https://github.com/foundryvtt/dnd5e/tree/release-6.1.2).

Sources:

- Foundry API:
  [`ActorData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.ActorData.html),
  [`BaseActor`](https://foundryvtt.com/api/v14/classes/foundry.documents.BaseActor.html), and
  [`PrototypeToken`](https://foundryvtt.com/api/v14/classes/foundry.data.PrototypeToken.html).
- dnd5e models in
  [`module/data/actor/`](https://github.com/foundryvtt/dnd5e/tree/release-6.1.2/module/data/actor).
- Real exports in [`jsons-reference/`](../../../jsons-reference/).

The three local Actors (Charizard, Magikarp, and Pikachu) are `npc` documents,
exported with Foundry 14.370 and dnd5e 6.0.6; they are historical examples.
This memory distinguishes the core schema, dnd5e models, derived values,
embedded documents, and translatable text for the versions indicated above.

## General model

`Actor` represents a creature, character, group, faction, encounter, or
vehicle. The dnd5e model is selected through the top-level `type`; `system`
contains the subtype data, while `prototypeToken`, `items`, and `effects`
are fields of the top-level document. Representative minimal example:

```json
{
	"_id": "...",
	"name": "...",
	"type": "npc",
	"img": "...",
	"system": {},
	"prototypeToken": {},
	"items": [],
	"effects": [],
	"folder": null,
	"sort": 0,
	"ownership": {},
	"flags": {},
	"_stats": {}
}
```

`items` and `effects` are embedded documents, not properties of `system`.

## Top-level fields and metadata

| Field            | Type/use                                                               | Translation                        |
| ---------------- | ---------------------------------------------------------------------- | --------------------------------- |
| `_id`            | Unique technical ID; may form part of the UUID                          | No                                |
| `name`           | Visible name                                                           | Yes; contains the key directly     |
| `type`           | `character`, `encounter`, `faction`, `group`, `npc`, or `vehicle`       | No                                |
| `img`            | Image path/URL                                                         | No                                |
| `system`         | dnd5e subtype model                                                    | Selective                         |
| `prototypeToken` | Future token configuration                                             | `name` only                       |
| `items`          | Embedded Items                                                         | Recursive according to Item       |
| `effects`        | Embedded Active Effects                                                | Visible text only                 |
| `folder`         | Folder ID or `null`                                                    | No                                |
| `sort`           | Numeric order                                                          | No                                |
| `ownership`      | Permissions; usual levels 0–3                                          | No                                |
| `flags`          | System/module metadata                                                 | No by default                     |
| `_stats`         | Versions, timestamps, and provenance                                   | No                                |

Example of the project name and metadata:

```json
{
	"_id": "i18n-test-actor-01",
	"name": "POKEMON5E.I18nTest.Actors.Actor01.Name",
	"flags": {
		"pokemon5e": {
			"i18n": {
				"semanticId": "pokemon5e.i18n-test.actor-01"
			}
		}
	}
}
```

`semanticId` is stable and does not replace field keys. Keys, canonical paths,
or import metadata must not be stored in `flags`.

`_stats` may contain `coreVersion`, `systemId`, `systemVersion`,
`createdTime`, `modifiedTime`, `lastModifiedBy`, `compendiumSource`,
`duplicateSource`, and `exportSource`. It is technical provenance, not
semantic identity, and it is not written or translated manually.

### `prototypeToken`

It is core configuration, not part of `system`. It may include:

```json
{
	"name": "...",
	"actorLink": false,
	"width": 1,
	"height": 1,
	"depth": 1,
	"elevation": 0,
	"sort": 0,
	"rotation": 0,
	"alpha": 1,
	"hidden": false,
	"locked": false,
	"lockRotation": false,
	"occludable": true,
	"displayName": 0,
	"displayBars": 0,
	"disposition": 0,
	"texture": {},
	"bar1": { "attribute": null },
	"bar2": { "attribute": null },
	"light": {},
	"sight": {},
	"detectionModes": [],
	"flags": {},
	"ring": {}
}
```

Do not translate links, dimensions, elevation, order, rotation, alpha,
visibility, disposition, texture, bars, light, sight, detection, ring,
flags, `movementAction`, `randomImg`, `appendNumber`, or
`prependAdjective`.

`prototypeToken.name` is visible text and may be the same key as `name`:

```json
"name": "POKEMON5E.I18nTest.Actors.Actor01.Name"
```

## Data model and variants

### dnd5e common `system`

Every model has `system.identifier`, which is a technical identifier and is
not translated. Creature models share abilities, attributes, details, traits,
skills, spells, resources, and currency.

#### Identifiers, currency, and skills

```json
"identifier": "pikachu",
"currency": {
	"pp": 0,
	"gp": 0,
	"ep": 0,
	"sp": 0,
	"cp": 0
}
```

The currency keys (`pp`, `gp`, etc.) and their values are not translated.

`abilities` normally uses `str`, `dex`, `con`, `int`, `wis`, `cha`. Each
ability may have `value`, `proficient`, `max`, and `attack`, `check`, and
`save` configuration, with `roll.min`, `roll.max`, and `roll.mode` options.
These are numbers, IDs, and configuration.

`skills` normally uses `acr`, `ani`, `arc`, `ath`, `dec`, `his`, `ins`,
`itm`, `inv`, `med`, `nat`, `prc`, `prf`, `per`, `rel`, `slt`, `ste`, and
`sur`. A skill may have `ability`, `value`, `bonuses.passive`, and roll
configuration. None of this is translated. `tools` is an equivalent
configuration map.

`spells` usually contains `spell1`–`spell9` and `pact`, with `value` and
`override`. `bonuses`, `rolls`, and `conditions` are configuration, formulas,
or derived values; they are not translatable text.

### `system.attributes`

| Field           | Content                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `ac`            | AC calculation: `calcs`, `flat`, `formulas`, `override`, `armor`, `shield`, `cover`; numbers, formulas, or IDs |
| `hp`            | `value`, `max`, `temp`, `tempmax`, `formula`, and derived values such as `bloodied`                        |
| `init`          | Ability and initiative configuration                                                                       |
| `movement`      | Speeds, `units`, `hover`, and ignored difficult terrain                                                    |
| `attunement`    | `max` and `value`                                                                                           |
| `senses`        | Vision ranges, `units`, and `special`                                                                      |
| `spell`         | Level, ability, attack, DC, and modifier                                                                   |
| `exhaustion`    | Numeric level                                                                                               |
| `concentration` | Ability, roll, and `limit`                                                                                  |
| `loyalty`       | Value or loyalty map                                                                                        |
| `hd`            | Expended hit dice                                                                                           |
| `death`         | `success`/`failure` counters and roll                                                                       |
| `price`         | `value` and denomination (`gp`, etc.)                                                                      |

Everything is configuration, a number, an ID, or a formula except
`attributes.senses.special`, which may contain free text and is translatable.
Derived fields should not be forced in source data if the model calculates
them.

### `system.details`

```json
"biography": {
	"value": "",
	"public": ""
}
```

`biography.value` and `biography.public` are translatable HTML. `alignment`,
`ideal`, `bond`, `flaw`, `appearance`, `trait`, `gender`, `eyes`, `height`,
`faith`, `hair`, `skin`, `age`, and `weight` are also free text and
translation candidates when present.

Do not translate `level` (numeric) or `race` when it is an Item/UUID
reference.

NPCs may add:

```json
"type": {},
"habitat": {
	"value": [],
	"custom": ""
},
"cr": 1,
"treasure": {
	"value": []
}
```

`type`, `habitat.value`, `cr`, and `treasure.value` are configuration, IDs, or
numbers. `habitat.custom` is free text.

Characters may add `background`, `originalClass`, `xp.value`, and appearance
details. `background` and `originalClass` may be references and are not
automatically translated.

Groups additionally use `description.full` and `description.summary`
(translatable HTML). Vehicles use `details.type`, which is configuration.

### Resources, source, and traits

#### `system.resources`

Characters may have `primary`, `secondary`, and `tertiary`, with `value`,
`max`, `sr`, `lr`, and `label`. The first four are configuration; `label`
is translatable free text.

NPCs may have:

```json
"legact": {"max": 0, "spent": 0},
"legres": {"max": 0, "spent": 0},
"lair": {"value": false, "initiative": null, "inside": false}
```

These are counters and states.

#### `system.source`

`source.revision` and `source.rules` identify the revision and rules; they are
not translatable text.

#### `system.traits`

- `size`: ID (`tiny`, `sm`, `med`, `lg`, `huge`, `grg`).
- `di`, `dr`, `dv`: `value` with damage IDs, `custom`, and `bypasses`.
- `dm`: damage amounts and bypasses.
- `ci`: condition IDs and `custom`.
- `languages`: IDs, `custom`, and `communication`.
- Character: `weaponProf.mastery` and `armorProf`.
- Vehicle: `weight`, `keel`, `beam` (value and units), and `dimensions`.

IDs, units, and rules are not translated. `custom` fields and `dimensions`
when it contains prose may be translated.

### Registered models

#### `character`

Inherits the creature model and adds inspiration, death saves, experience,
`piety`, resources, masteries, armor proficiencies, character details, and
`favorites`. `favorites` contains references (`type`, `id`, `sort`) and is
not translated. Numeric and configuration values are also not translated.

#### `npc`

It is the model used by the three local JSON files. It adds expended HD, HP
and death, the HP formula, price, spell level, type/habitat/CR/treasure,
legendary action and resistance resources, lair, and important traits.

#### `vehicle`

Adds HP, actions/stations, capacity, quality, travel, `crew`, `draft`,
`passengers`, cargo, and size/weight/dimension properties. Crew and passenger
collections are references to Actors:

```text
crew.max, crew.value[]
draft.value[]
passengers.max, passengers.value[]
```

References, quantities, units, and states are not translated.
The model preserves `system.attributes.ac` through the shared attributes;
in dnd5e 6.1.2, it no longer defines the vehicle model's 6.0.6-specific
initial value `"flat"` for `ac.calc`.

#### `group`

Adds:

```text
description.full
description.summary
attributes.travel
details.xp.value
members[].actor
primaryVehicle
```

Descriptions are translatable HTML; members and vehicle are references.

#### `encounter`

dnd5e 6.1.2 registers it with `system.members[]`, whose members have `uuid`
(Actor UUID) and `quantity` (`value`, initially an integer of 1, and optional
`formula`). It was verified directly in
[`encounter.mjs`](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/data/actor/encounter.mjs);
the same member schema is present in `release-6.0.6`.

#### `faction`

Registered type in dnd5e 6.1.2
([model](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/data/actor/faction.mjs)).
It is recognized here but is deferred outside the current scope of Pokémon5e.

## Embedded documents or structures

### Items

```json
"items": [{
	"_id": "...",
	"name": "...",
	"type": "feat",
	"system": {},
	"effects": [],
	"flags": {}
}]
```

Each Item retains its own model. Translate `name`,
`system.description.value`, `system.description.chat`,
`system.unidentified.name`, `system.unidentified.description`,
`system.requirements`, `system.activities.*.description.value`, and Pokémon 5e
prose fields selectively. Do not translate IDs, types, images, UUIDs, formulas,
properties, units, prerequisites, rules, or Active Effect changes.

### Active Effects

They may appear directly in `actor.effects` or in an Item:

```json
{
	"_id": "...",
	"name": "...",
	"img": "...",
	"description": "...",
	"disabled": false,
	"transfer": false,
	"changes": [],
	"duration": {},
	"statuses": [],
	"flags": {}
}
```

Translate only `name`, `description`, and presentation fields that are
explicitly textual. Do not translate IDs, icons, `changes[].key`,
`changes[].mode`, formulas/operational values, duration, priority, statuses,
origin UUID, or flags.

## i18n translation policy

Translation must be a model-specific whitelist; never translate every string
recursively.

### Semantic candidates

```text
name
prototypeToken.name
system.details.biography.value
system.details.biography.public
system.details.alignment
system.details.ideal
system.details.bond
system.details.flaw
system.details.appearance
system.details.trait
system.details.gender
system.details.eyes
system.details.height
system.details.faith
system.details.hair
system.details.skin
system.details.age
system.details.weight
system.details.habitat.custom
system.traits.di.custom
system.traits.dr.custom
system.traits.dv.custom
system.traits.ci.custom
system.traits.languages.custom
system.attributes.senses.special
system.resources.*.label
system.description.full
system.description.summary
items[].name
items[].system.description.value
items[].system.description.chat
items[].system.unidentified.name
items[].system.unidentified.description
items[].system.requirements
items[].system.activities.*.description.value
effects[].name
effects[].description
```

The final list will depend on the catalog and model. Never translate IDs,
UUIDs, paths, types, images, formulas, numbers, currency, damage, languages,
traits, sizes, units, spell slots, counters, permissions, folders, order,
technical flags, `_stats`, or token configuration.

## Implications for test packs

The five current JSON files are `npc` skeletons with `system: {}`, empty
collections, names as keys, and `semanticId`. They are useful for testing IDs,
names, and flags, but not the complete schema. To test Actor translation,
add a real NPC `system`, biography, at least one embedded Item, optionally an
Active Effect, and a real or generated `prototypeToken`.

Local references:

- [`fvtt-Actor-charizard-NEFF5Jdro5TPZlNt.json`](../../../jsons-reference/from-v14.370/fvtt-Actor-charizard-NEFF5Jdro5TPZlNt.json)
- [`fvtt-Actor-magikarp-cn9hGlY8uiaeV81p.json`](../../../jsons-reference/from-v14.370/fvtt-Actor-magikarp-cn9hGlY8uiaeV81p.json)
- [`fvtt-Actor-pikachu-o2I7jJxnKTO6TvTt.json`](../../../jsons-reference/from-v14.370/fvtt-Actor-pikachu-o2I7jJxnKTO6TvTt.json)

## Confidence, limitations, and pending verification

**High confidence:** core schema, separation of `system`, registered types,
common models, local NPC, embedded documents, and the policy against
translating dnd5e operational data for 6.1.2.  
**Medium confidence:** exact `prototypeToken` defaults and future Pokémon 5e
extensions.

Before expanding the packs:

1. Export real `character`, `group`, `vehicle`, and `encounter` documents if
   needed as fixtures.
2. Compare a minimum Actor created from JSON with one that was exported.
3. Confirm which derived fields `compilePack` adds or removes.
4. Define semantic paths by model in the catalog.
5. Test which metadata Foundry preserves when importing a translated Actor.
