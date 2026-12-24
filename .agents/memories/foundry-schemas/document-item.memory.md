# Item Schema Overview in Foundry v14 + dnd5e 6.1.2

## Scope and sources

Objective: document the `Item` schema for Foundry **v14.371** and dnd5e
**6.1.2**.

Primary sources:

- Official [Foundry v14 — `ItemData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.ItemData.html) API.
- Official [Foundry v14 — `BaseItem`](https://foundryvtt.com/api/v14/classes/foundry.documents.BaseItem.html) API.
- dnd5e code [`release-6.1.2`](https://github.com/foundryvtt/dnd5e/tree/release-6.1.2).
  The project item examples examined for this memory — `pokedex`, `poke-ball`,
  `pokemon-type`, `pokemon-ability`, and `pokemon-move` — are historical examples
  from Foundry **14.370** and dnd5e **6.0.6**; they are not used as the definition
  of the current schema.

## General model

`Item` is a top-level document with a `system` that depends on `type` and a
collection of embedded Active Effects. Its representative minimal form is:

```json
{
	"_id": "...",
	"name": "...",
	"type": "feat",
	"img": "...",
	"system": {},
	"effects": [],
	"folder": null,
	"sort": 0,
	"ownership": {},
	"flags": {},
	"_stats": {}
}
```

Items may be standalone documents or belong to an Actor; their dnd5e model
changes according to `type`.

## Top-level fields and metadata

| Field       | Type             | Purpose                    |
| ----------- | ---------------- | -------------------------- |
| `_id`       | `string`         | Unique document identifier |
| `name`      | `string`         | Visible name               |
| `type`      | `string`         | dnd5e subtype of the Item  |
| `img`       | `string`         | Image path                 |
| `system`    | `object`         | dnd5e-specific data        |
| `effects`   | `array`          | Embedded Active Effects    |
| `folder`    | `string \| null` | Folder ID                  |
| `sort`      | `number`         | Order within the folder    |
| `ownership` | `object`         | Permissions                |
| `flags`     | `object`         | Additional metadata        |
| `_stats`    | `object`         | Foundry technical metadata |

### Identity and presentation

- `_id` must be unique within the pack, may be preserved during import, and
  forms UUIDs such as `Compendium.pokemon5e.i18n-test-items.Item.i18n-test-item-01`.
  It is technical, not semantic, identity and should not be changed automatically
  during translation. Kebab-case is appropriate.
- `name` will directly contain a key, for example
  `POKEMON5E.I18nTest.Items.Item01.Name`; it should not be repeated in flags.
  It may be normal text or a `POKEMON5E.*` key; HTML is not recommended.
- `type` is the top-level type recognized by dnd5e, not `system.type.value`.
  Main types: `background`, `class`, `consumable`, `container`, `equipment`,
  `facility`, `feat`, `loot`, `race`, `renown`, `spell`, `subclass`, `tool`,
  `weapon`.
- `renown` exists since dnd5e 6.1.0; it is recognized as a type but remains
  deferred outside the current scope of Pokémon5e
  ([model](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/data/item/renown.mjs)).
- `img` accepts system, module, or user paths and compatible URLs. Project examples use
  `feature.svg`, `consumable.svg`, `tool.svg`, and `weapon.svg`; `""` is an
  empty representation, not necessarily valid for the UI. A real image or the
  model default value is preferable.

### Folder, order, permissions, and flags

- `folder` is a Folder ID or `null`, not the folder name.
- `sort` is relative order, normally an integer; it is not translated.
- `ownership` uses the usual levels `0 = NONE`, `1 = LIMITED`,
  `2 = OBSERVER`, `3 = OWNER`, plus per-user permissions:

```json
"ownership": {
	"default": 0,
	"user-id": 3
}
```

- `flags` contains system/module metadata. For compendium documents it should
  initially contain only:

```json
"flags": {
	"pokemon5e": {
		"i18n": {
			"semanticId": "pokemon5e.i18n-test.item-01"
		}
	}
}
```

Do not place translation keys, translatable paths, `catalogVersion`,
`importLanguage`, or `modifiedProperties` there.

### `_stats`

Foundry generates `_stats`; it should not be written manually in JSON sources:
the following block reflects the versions of the historical examples examined
(14.370 and 6.0.6), not the versions of the schema described above.

```json
"_stats": {
	"coreVersion": "14.370",
	"systemId": "dnd5e",
	"systemVersion": "6.0.6",
	"createdTime": 1793741148200,
	"modifiedTime": 1793741208951,
	"lastModifiedBy": "...",
	"compendiumSource": null,
	"duplicateSource": null,
	"exportSource": {}
}
```

`compendiumSource` is technical provenance and does not replace
`flags.pokemon5e.i18n.semanticId`.

## Data model and variants

### `system`: description, identity, and source

The structure depends on `type`, but it contains reusable groups.

```json
"description": {
	"value": "",
	"chat": ""
}
```

- `description.value` and `description.chat` are nullable HTML strings. They
  may contain keys, for example `POKEMON5E.I18nTest.Items.Item01.Description`
  and `...ChatDescription`.
- `identifier` is a stable identifier, normally kebab-case, for internal
  references; it is not `_id`, is not visible, and is not translated.
- `source` contains content metadata:

```json
"source": {
	"revision": 1,
	"rules": "2024"
}
```

`revision` is numeric; `rules` is an open string, normally `"2014"` or
`"2024"`. It is not equivalent to `_stats.compendiumSource`.

### Uses

```json
"uses": {
	"spent": 0,
	"recovery": []
}
```

`spent` is the number consumed; `recovery` is an array of rules, for example
`{ "period": "sr", "formula": "1" }`; `max` may be a formula or a calculated
value, such as `"2"`. `autoDestroy: false` is especially relevant for
consumables.

### Activities

`activities` is an object indexed by ID, not normally an array:

```json
"activities": {
	"Tf72wf2v1CWIaqLm": {
		"_id": "Tf72wf2v1CWIaqLm",
		"type": "check"
	}
}
```

It may represent an attack, check, healing, saving throw, spell cast, utility,
teleportation, transformation, summoning, damage, or enchantment. Common
properties: `_id`, `type`, `img`, `sort`, `activation`, `behaviors`,
`consumption`, `description`, `duration`, `effects`, `flags`, `range`,
`target`, `uses`, and `visibility`.

- `activation`: required time/action; common types include `action`, `bonus`,
  `reaction`, `minute`, `hour`, `day`, `shortRest`, `longRest`, `turnStart`,
  `turnEnd`, `legendary`, `mythic`, `lair`, `crew`, and `special`.
- `consumption`: consumed resources (spell slots, Item or Actor uses,
  quantities, and scaling). Example:

```json
"consumption": {
	"scaling": { "allowed": false },
	"spellSlot": true,
	"targets": []
}
```

- `duration`: `units`, `value`, `concentration`, `expiry`, and `override`;
  example instance:

```json
"duration": {
	"units": "inst",
	"expiry": null,
	"concentration": false,
	"override": false
}
```

- `range` may use `self`, `touch`, `ft`, `mi`, `m`, `km`, `spec`, or `any`;
  `target` describes targets and templates (`template`, `affects`, `override`,
  `prompt`).
- `visibility` controls availability through `level`, `requireAttunement`,
  `requireIdentification`, and `requireMagic`.

Specific types and structures:

```json
"attack": {
	"critical": {},
	"flat": false,
	"type": {}
},
"damage": {
	"critical": {},
	"includeBase": true,
	"parts": []
}
```

- `attack`/`damage` are used for weapons and attacks.
- `check` may be `{ "associated": [], "dc": {}, "visible": true }`; it is used
  for ability, tool, or attribute checks. It is a real example from a project
  `pokedex` item.
- `heal` uses damage data, for example
  `{ "number": 1, "denomination": "d8", "bonus": "" }` in `healing`.
- `save` uses `{ "ability": [], "bonus": "", "dc": {}, "visible": true }`.
- `utility` executes a formula/utility action without an attack or saving throw.
- `cast` represents casting a spell and may include `spell.ability`, `level`,
  `properties`, `spellbook`, and `uuid`.
- There is no `use` activity in dnd5e 6.1.2: "use" is an operation, not a type.

### Advancement and `system.type`

`advancement` is a collection modeled by dnd5e, not an arbitrary object.
It appears especially in `feat`, `class`, `subclass`, `background`, and `race`,
and may describe ability improvements, skill selections, acquired Items,
level progression, subtypes, and automatic benefits.

`system.type` categorizes the Item within its top-level type:

```json
"type": {
	"value": "",
	"subtype": ""
}
```

Common values:

- Consumable: `potion`, `poison`, `food`, `scroll`, `wand`, `rod`, `ammo`.
- Equipment: `light`, `medium`, `heavy`, `shield`, `ring`, `trinket`, `wondrous`.
- Weapon: `simpleM`, `simpleR`, `martialM`, `martialR`, `natural`, `improv`,
  `siege`.
- Tool: `art`, `game`, `music`.

Fields vary: `feat` may use `value` and `subtype`; `tool` and `weapon` use
`value` and `baseItem`; other models remove one of them.

### Physical and equippable fields

Physical types (`consumable`, `tool`, `weapon`, `equipment`, `loot`, `container`):

- `identified: true` indicates identification.
- `unidentified` may contain `name` and `description` before identification.
- `container` is the ID/reference of another Item or `null`.
- `quantity` is a non-negative integer.
- `weight` contains `value` and `units`, normally `"lb"`.
- `price` contains `value` and `denomination`, normally `gp`, `sp`, or `cp`.
- `rarities` and `properties` are JSON arrays even though dnd5e may model them
  internally as `Set`.
- Possible properties include `mgc`, `vocal`, `somatic`, `material`, `ritual`,
  `concentration`, `fin`, `hvy`, `lgt`, `rch`, `rel`, `ret`, `thr`, `two`,
  and `ver`; they depend on the type.

Equippable fields:

- `attunement` expresses the attunement requirement (none, required,
  conditional, or special).
- `attuned` indicates current state and may be derived when the Item belongs
  to an Actor; it does not replace the requirement.
- `equipped` indicates whether the Item is equipped.

### Item types

- `feat`: `activities`, `uses`, `advancement`, `description`, `identifier`,
  `source`, `crewed`, `enchant`, `prerequisites` (`items`, `repeatable`),
  `properties`, `requirements`, and `type` (`value`, `subtype`). It may add
  level, requirements, prerequisites, repeatability, advancement, enchantment,
  activities, coverage, and properties. `pokemon-type` and `pokemon-ability`
  are good examples.
- `consumable`: physical fields, `damage.base`, `damage.replace`, `uses`, and
  `autoDestroy`; it may represent potions, food, poisons, ammunition, scrolls,
  and wands. Example: `poke-ball`.
- `tool`: `ability`, `bonus`, `chatFlavor`, `proficient`, `properties`, and
  `type.value/baseItem`; `proficient` accepts numeric levels. Example:
  `pokedex`.
- `weapon`: `damage.base/versatile`, `crew.value`, `ammunition`, `armor`,
  `properties`, `proficient`, `range.units`, and `type.value/baseItem`; it
  normally includes an `attack` activity. Example: `pokemon-move`.
- `equipment`: armor, shields, rings, magic items, clothing, and wondrous
  items; relevant fields include `armor`, `magicalBonus`, `proficient`,
  `properties`, `strength`, and `type`.
- `container`: `capacity.count/volume/weight` and `properties`; quantity is
  generally limited to one unit.
- `loot`: physical inventory plus `properties` and `type`.
- `spell`: `ability`, `activation`, `duration`, `level`, `materials`,
  `preparation`, `prepared`, `properties`, `range`, `school`, `sourceItem`,
  and `target`. Common schools: `abj`, `con`, `div`, `enc`, `evo`, `ill`,
  `nec`, `trs`.
- `background`: description, advancement, and starting equipment.
- `class`: hit die, levels, primary abilities, properties, spellcasting,
  advancement, and starting equipment.
- `subclass`: `classIdentifier` and `spellcasting`.
- `race`: important exception; `system.type` represents creature type, not
  the standard `ItemTypeField` structure. It also includes movement, senses,
  creature type, and advancement.
- `facility`: dnd5e 6.1.2's specialized type for construction, manufacturing,
  defenders, employees, level, progress, size, and trade.

## Embedded documents or structures

### Active Effects

`effects` is a collection of embedded documents, not an arbitrary field.
An element may contain `_id`, `name`, `img`, `description` (HTML),
`disabled`, `transfer`, `changes`, `duration`, `statuses`, `origin`, and
`flags`.

## i18n translation policy

Translation must be limited to declared semantic paths; every string must not
be translated recursively.

### Mainly translatable paths

```text
name
system.description.value
system.description.chat
system.unidentified.name
system.unidentified.description
system.requirements
system.activities.*.description.value
system.activities.*.name
```

Do not recursively traverse every `system`: formulas, UUIDs, IDs, types,
properties, units, and configuration are not translatable text. Define the
path table by Item type and then by activity.

## Implications for test packs

Items with only `"system": {}` are visual skeletons, not complete dnd5e
documents. A `feat` should approximate:

```json
"system": {
	"activities": {},
	"uses": { "spent": 0, "recovery": [] },
	"advancement": {},
	"description": {
		"value": "POKEMON5E.I18nTest.Items.Item01.Description",
		"chat": ""
	},
	"identifier": "i18n-test-item-01",
	"source": { "revision": 1, "rules": "2024" },
	"crewed": false,
	"enchant": {},
	"prerequisites": { "items": [], "repeatable": false },
	"properties": [],
	"requirements": "",
	"type": { "value": "", "subtype": "" }
}
```

For the next test JSON files, use as a base:

- `feat`: `pokemon-type`;
- `consumable`: `poke-ball`;
- `tool`: `pokedex`;
- `weapon`: `pokemon-move`.

## Confidence, limitations, and pending verification

**Confidence:** high for the base contract and dnd5e 6.1.2 fields;
medium-high for configurable values, because dnd5e leaves several as open
strings even though it provides recognized dictionaries.
