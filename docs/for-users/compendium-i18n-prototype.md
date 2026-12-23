# Compendium i18n prototype

> **Prototype notice:** This page documents the archived feasibility prototype
> for compendium internationalization. The formal compendium i18n implementation
> has not started; this is not the final documentation for that feature.

For the technical implementation, see
[For developers](../for-developers/compendium-i18n-prototype.md).

## What it does

The prototype displays the content of one test Actor compendium,
`pokemon5e.i18n-test-actors`, in the selected data language. It does not change
the stored compendium content or world documents.

Only two parts of the five test Actors are translated:

- the Actor `name`;
- the public biography shown on the Actor sheet.

Everything else stays outside the prototype: other compendium packs, other
document types, other fields, pack labels, folders, imports, and world
documents.

## Settings

The prototype reads two world settings that require a world reload when
changed:

- **Data language** selects the language of compendium content. The default is
  **Same as Foundry**, which follows the language selected in Foundry. The
  prototype's translations were exercised in English, Spanish, and Brazilian
  Portuguese.
- **Show compendium keys** reveals the literal `POKEMON5E.*` translation keys
  instead of translated values and ignores the data language while enabled.

The prototype never changes the active Foundry interface language.

## What you see in Foundry

When a translation is available in the selected language, the test Actor pack
shows:

- translated Actor names in the compendium list, in-pack search, and global
  search;
- translated names and public biographies when an Actor is opened;
- the same translated values continue to appear when an Actor is reopened or
  viewed again.

After changing **Data language** and reloading the world, the test pack shows
the new language only; no values from the previous language remain.

When a translation is unavailable, the original literal key remains visible. If
translations cannot be loaded or applied, the module reports the failure in the
browser console and leaves keys visible instead of showing partial or incorrect
translations. Reading translated Actors does not modify the stored compendium
content or create or alter world Actors.

## Prototype limitations

- Only the `pokemon5e.i18n-test-actors` test pack and its five Actors are
  covered.
- Only Actor names and public biographies are translated; pack titles, labels,
  folders, and other pack details remain untranslated (the pack title can appear
  as a literal key).
- Translations are available for English, Spanish, and Brazilian Portuguese;
  only the selected language is used and no fallback language is applied.
- The formal compendium i18n feature, including broader scope such as labels,
  folders, and importing compendium entries into the world, is not implemented
  in this prototype.
