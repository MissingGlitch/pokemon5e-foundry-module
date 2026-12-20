# Spec Delta

## Purpose

Defines the behavior required to translate the test Actor compendium in memory, including its native index and cached documents, for a selected data language without changing persisted source packs or world documents.

## ADDED Requirements

### Requirement: Limited Actor field translation

The system SHALL translate only `name` and `system.details.biography.public` in `pokemon5e.i18n-test-actors` Actor documents when the configured data language contains a matching string translation.

#### Scenario: English Actor translation

- **WHEN** the prototype reads a test Actor with data language `en`
- **THEN** approved `POKEMON5E.*` string values are replaced with English dictionary strings
- **AND** the Actor's identifier and metadata remain intact

#### Scenario: Spanish Actor translation

- **WHEN** the prototype reads a test Actor with data language `es`
- **THEN** approved `POKEMON5E.*` string values are replaced with Spanish dictionary strings

#### Scenario: Brazilian Portuguese Actor translation

- **WHEN** the prototype reads a test Actor with data language `pt-BR`
- **THEN** approved `POKEMON5E.*` string values are replaced with Brazilian Portuguese dictionary strings

### Requirement: Native compendium index and cache use the selected language

The system SHALL expose approved translations in the test pack's native index and cached Actor documents so compendium browsing and retrieval use a consistent data language.

#### Scenario: Initial index load

- **WHEN** the test pack index is loaded for the first time with a dictionary containing translations
- **THEN** each supported Actor's index `name` uses the selected translation
- **AND** the compendium list and pack search use the translated name
- **AND** index metadata outside `name` remains unchanged

#### Scenario: Actor document enters the cache

- **WHEN** a translated test Actor is read and retained in the pack's in-memory cache
- **THEN** its approved fields use the selected data language
- **AND** retrieving the Actor from that cache returns the same translated values

### Requirement: Exact data language resolution

The system SHALL resolve the data language exactly and SHALL NOT change the active Foundry interface language.

#### Scenario: Foundry language selection

- **WHEN** data language is `foundry`
- **THEN** the selected dictionary is the exact value of `game.i18n.lang`

#### Scenario: Configured regional language

- **WHEN** data language is `pt-BR`
- **THEN** only `pt-BR` data is loaded
- **AND** no language normalization or fallback is performed

### Requirement: Compendium key override

The system SHALL expose literal translation keys in the test pack's supported document fields and index name when `compendiumKeys` is enabled.

#### Scenario: Key display override

- **WHEN** `compendiumKeys` is `true`
- **THEN** supported document fields and index names remain unchanged
- **AND** `dataLanguage` is not consulted for translation

### Requirement: Missing translations remain visible

The system SHALL leave a literal key visible when the selected dictionary lacks a translation or the dictionary entry is not a string.

#### Scenario: Missing key in an incomplete dictionary

- **WHEN** the selected dictionary lacks a key found in a test Actor field or index name
- **THEN** the original `POKEMON5E.*` key remains visible

#### Scenario: Non-string dictionary value

- **WHEN** a matching dictionary entry is not a string
- **THEN** the original `POKEMON5E.*` key remains visible

### Requirement: Prototype scope isolation

The system SHALL NOT translate documents outside the approved test pack, Actor document type, and field paths, or index fields other than the approved test Actor name.

#### Scenario: Another pack is read

- **WHEN** `_getDocuments` returns a document from a pack other than `pokemon5e.i18n-test-actors`
- **THEN** the returned document data and index data are unchanged

#### Scenario: Another document type is read

- **WHEN** `_getDocuments` returns an Item or JournalEntry from the test scope
- **THEN** the returned document data and index data are unchanged

#### Scenario: An unapproved document or index field is read

- **WHEN** a read contains fields outside the two approved Actor paths or an index field other than `name`
- **THEN** those fields remain unchanged

### Requirement: Runtime translations do not persist to source packs or world documents

The system SHALL keep translated values in Foundry's runtime index and document cache without persisting them to source packs or creating or altering world documents.

#### Scenario: Reading a translated Actor

- **WHEN** a test Actor is read and its translated values enter the native runtime index or cache
- **THEN** the persisted source pack remains unchanged
- **AND** no world Actor is created or altered

### Requirement: Runtime state follows a language change after reload

After the world reloads with a different configured data language, the test pack's native index and cached Actor documents SHALL reflect only the newly selected language.

#### Scenario: Change language from English to Spanish

- **WHEN** the configured data language changes from `en` to `es`, the world is reloaded, and the test Actors are read again
- **THEN** the test pack index and cached Actor documents use Spanish translations
- **AND** no English translation remains in the active runtime state

### Requirement: Explicit integration and loading failures

The system SHALL preserve backend behavior and report integration or dictionary failures without silently substituting partial translation.

#### Scenario: Backend target is unavailable or incompatible

- **WHEN** the expected internal read target cannot be installed safely
- **THEN** the integration reports an error
- **AND** original compendium behavior remains available

#### Scenario: Dictionary loading fails

- **WHEN** the selected dictionary cannot be loaded or parsed
- **THEN** the system reports the error
- **AND** untranslated keys remain visible

#### Scenario: Backend read fails

- **WHEN** the original backend read throws or rejects
- **THEN** the original error is propagated
- **AND** translation does not replace or hide that error
