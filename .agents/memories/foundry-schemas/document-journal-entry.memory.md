# JournalEntry Schema Overview: Foundry v14 + dnd5e 6.1.2

## Scope and sources

Objective: document `JournalEntry`, `JournalEntryPage`, and
`JournalEntryCategory` for Foundry **v14.371** and dnd5e **6.1.2**,
[`release-6.1.2`](https://github.com/foundryvtt/dnd5e/tree/release-6.1.2).

Sources:

- API:
  [`JournalEntryData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.JournalEntryData.html),
  [`JournalEntryPageData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.JournalEntryPageData.html),
  [`JournalEntryPageTextData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.JournalEntryPageTextData.html),
  [`JournalEntryPageVideoData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.JournalEntryPageVideoData.html), and
  [`JournalEntryCategoryData`](https://foundryvtt.com/api/v14/interfaces/foundry.documents.types.JournalEntryCategoryData.html).
- Installed core, read-only: `common/documents/journal-entry.mjs`,
  `journal-entry-page.mjs`, and `journal-entry-category.mjs`.
- dnd5e:
  [`module/data/journal/`](https://github.com/foundryvtt/dnd5e/tree/release-6.1.2/module/data/journal).
  The real JournalEntry example examined for this memory is a historical example
  from Foundry 14.370 and dnd5e 6.0.6, with `text`, `image`, `pdf`, `rule`, and
  `video` pages.

## General model

`JournalEntry` does not have a common dnd5e `system`. Its semantic content is
in the name, categories, and pages; each page has a `system` that depends on
`type`. `pages` and `categories` are embedded Foundry collections. Minimal
example:

```json
{
	"_id": "i18n-test-journal-01",
	"name": "POKEMON5E.I18nTest.Journals.Journal01.Name",
	"pages": [],
	"categories": [],
	"folder": null,
	"sort": 0,
	"ownership": {},
	"flags": {},
	"_stats": {}
}
```

## Top-level fields and metadata

| Field        | Purpose                             | Translation     |
| ------------ | ----------------------------------- | --------------- |
| `_id`        | Unique technical ID / part of UUID  | No              |
| `name`       | Visible name                        | Yes; direct key |
| `pages`      | `JournalEntryPage[]`                | Per page        |
| `categories` | `JournalEntryCategory[]`            | Name yes        |
| `folder`     | Folder ID or `null`                 | No              |
| `sort`       | Numeric order                       | No              |
| `ownership`  | Permissions                         | No              |
| `flags`      | Metadata                            | No by default   |
| `_stats`     | Version, timestamps, and provenance | No              |

The name must contain the key and must never be duplicated in flags. `folder`
does not contain the folder name. `_stats` may include `coreVersion`,
`systemId`, `systemVersion`, timestamps, `lastModifiedBy`,
`compendiumSource`, `duplicateSource`, and `exportSource`; it is technical
metadata.

For this project:

```json
"flags": {
	"pokemon5e": {
		"i18n": {
			"semanticId": "pokemon5e.i18n-test.journal-01"
		}
	}
}
```

Do not store keys, canonical paths, or import metadata in flags.

## Data model and variants

### Top-level document and categories

The journal organizes semantic content into pages and categories. A category
has stable identity because `pages[].category` may reference its ID. Its
complete schema is described in **Embedded documents or structures**.

### Core page types

Foundry v14 declares `text`, `image`, `pdf`, and `video` as `coreTypes`.

#### `text`

Uses `text.content`, optionally `text.markdown`, and `text.format`. The
content and page name are translatable; `image.caption` may also exist.

#### `image`

Uses `src` and optionally `image.caption`. Translate the name and caption;
do not translate `src`.

#### `pdf`

Uses `src` for the PDF and `name` as the label. PDF internal content is not
part of the JSON and is not processed by the translator. A caption, if present,
is translatable.

#### `video`

Uses `src` and `video` options. Only the name and captions are text; URIs and
options are not translated.

Do not assume a core `web` type merely because `src` accepts external media.

### dnd5e 6.1.2 page types

dnd5e registers `class`, `map`, `rule`, `spells`, and `subclass`. It retains
the common fields and adds data under `pages[].system`.

#### `class`

```json
"system": {
	"item": "Item....",
	"description": {
		"value": "",
		"additionalHitPoints": "",
		"additionalTraits": "",
		"additionalEquipment": "",
		"subclass": ""
	},
	"style": "",
	"subclassHeader": "",
	"subclassItems": []
}
```

`item` and `subclassItems` are UUIDs; `style` is configuration. Translate all
HTML `description.*` fields and `subclassHeader`.

#### `subclass`

```json
"system": {
	"item": "Item....",
	"description": {"value": ""},
	"style": ""
}
```

Translate `description.value`; `item` is a UUID and `style` is configuration.

#### `map`

```json
"system": {"code": "A1"}
```

`code` identifies a map marker, is used to number the table of contents, and
is not translated.

#### `rule`

```json
"system": {
	"tooltip": "<p>...</p>",
	"type": "rule"
}
```

`tooltip` is translatable HTML. `type` must match `CONFIG.DND5E.ruleTypes`
and is not translated. If it is empty, dnd5e may use `text.content`.

#### `spells`

```json
"system": {
	"type": "class",
	"identifier": "bard",
	"grouping": "level",
	"description": {"value": ""},
	"spells": [],
	"unlinkedSpells": []
}
```

- `type`, `identifier`: technical IDs.
- `grouping`: `none`, `alphabetical`, `level`, or `school`.
- `description.value`: translatable HTML.
- `spells`: UUIDs.
- `unlinkedSpells`: manually written spells.

Each `unlinkedSpells[]` may have `_id`, `identifier`, `name`,
`system.level`, `system.school`, and `source.book`, `source.page`,
`source.custom`, `source.uuid`. In dnd5e 6.1.2, `source.uuid` uses a
`DocumentUUIDField` restricted to `Item` documents; in 6.0.6 it was a string.
IDs, level, school, and UUID are not translated. `name` may be visible text;
`source` fields are provenance and require an explicit catalog rule before
they are translated.

## Embedded documents or structures

### `JournalEntryCategory`

```json
{
	"_id": "category-01",
	"name": "POKEMON5E.I18nTest.Journals.Category01.Name",
	"sort": 100000,
	"flags": {},
	"_stats": {}
}
```

It contains only `_id`, `name`, `sort`, `flags`, and `_stats`. `name` is
translatable text; everything else is not. It has no `system`, `ownership`,
`folder`, or `type`. Its ID must remain stable because `pages[].category`
references it.

### `JournalEntryPage`

Representative schema:

```json
{
	"_id": "page-01",
	"name": "POKEMON5E.I18nTest.Journals.Page01.Name",
	"type": "text",
	"system": {},
	"title": { "show": true, "level": 1 },
	"image": { "caption": "" },
	"text": { "format": 1, "content": "" },
	"video": { "controls": true, "volume": 0.5 },
	"src": null,
	"category": null,
	"sort": 100000,
	"ownership": { "default": -1 },
	"flags": {},
	"_stats": {}
}
```

Fields:

- `_id`: technical ID.
- `name`: visible name, translatable.
- `type`: registered type; not translatable.
- `system`: type-specific `TypeDataModel`.
- `title.show`: whether to show the title.
- `title.level`: heading integer level 1–6.
- `image.caption`: visible caption, translatable.
- `text.content`: HTML when `format` is `1`, translatable.
- `text.markdown`: original Markdown source, translatable if present.
- `text.format`: `HTML = 1` or `MARKDOWN = 2`, not translatable.
- `video`: multimedia configuration.
- `src`: URI of an image, video, PDF, or other media, not translatable.
- `category`: category ID or `null`, not translatable.
- `sort`: numeric order.
- `ownership`: permissions; `default: -1` normally means inherit.
- `flags` and `_stats`: non-translatable metadata.

`video` contains `controls`, `loop`, `autoplay`, `volume` (0–1),
`timestamp` (seconds), and positive-integer `width`/`height`. Everything is
configuration. The translator must preserve HTML/Markdown markup, links,
UUIDs, enrichment commands, and attributes; it must not translate media paths
or configuration embedded in them.

## i18n translation policy

Translation must be a `type`-dependent whitelist, never recursion over every
string.

### Semantic candidates

```text
name
categories[].name
pages[].name
pages[].image.caption
pages[].text.content
pages[].text.markdown
pages[].system.description.value
pages[].system.description.additionalHitPoints
pages[].system.description.additionalTraits
pages[].system.description.additionalEquipment
pages[].system.description.subclass
pages[].system.subclassHeader
pages[].system.tooltip
pages[].system.unlinkedSpells[].name
```

Future extensions may add fields only if the catalog declares them.

### Do not translate

```text
_id, type, folder, sort, ownership, category, src, technical flags, _stats
title.show, title.level, text.format, video.*
system.item, system.subclassItems, system.code
system.type, system.identifier, system.grouping, system.spells
unlinkedSpells IDs, UUIDs, identifiers
```

Markup, media paths, links, enrichment commands, category IDs, and
configuration must be preserved.

### Catalog and `semanticId`

The journal retains only stable metadata:

```text
semanticId
→ JournalEntry type
→ page/category
→ page type
→ semantic property
→ canonical path
→ translation key
```

Keys live in the original values (`name`, `text.content`, etc.), not in
flags. `catalogVersion`, `importLanguage`, and `modifiedProperties` are only
added to the world document when it is imported.

## Implications for test packs

The five current JSON files in
[`packs-source/i18n-test/journals/`](../../../packs-source/i18n-test/journals/)
have `pages: []`, `categories: []`, `semanticId`, and no page content. They
test the journal name, not page translation.

A useful fixture should include:

1. a `text` page with HTML;
2. a translatable page name;
3. a category and a page that references it;
4. an `image` or `video` page to verify that `src` remains intact;
5. optionally `pdf`, `rule`, and special dnd5e types.

Journal, page, and category IDs must remain kebab-case and stable.

## Confidence, limitations, and pending verification

**High confidence:** core journal, page, and category schema; four core types;
text, image, video, title, category, permission, and stats fields; dnd5e types
listed for 6.1.2; separation between text, references, and configuration.

**Medium confidence:** exact defaults from a minimal JSON and extensions that
register new types.

Before compiling complete fixtures:

1. Choose page types for the five journals.
2. Confirm JSON-minimal normalization with Foundry.
3. Verify pack-indexed fields (`name`, `type`, `sort` for pages and the
   top-level index).
4. Define keys for embedded HTML/Markdown and links.
5. Test world import and preservation of `semanticId`.
