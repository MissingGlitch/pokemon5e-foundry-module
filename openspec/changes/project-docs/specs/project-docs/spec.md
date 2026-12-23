# Spec Delta

## Purpose

Defines the public documentation site (`docs/`), its audience and content conventions, and the generation/verification workflow that keeps it synchronized with the codebase and OpenSpec artifacts.

## ADDED Requirements

### Requirement: Documentation site infrastructure

The repository SHALL provide a `docs/` directory that renders as a documentation website using Docsify, previewable locally and publishable through GitHub Pages serving the `docs/` folder.

#### Scenario: Local preview

- **WHEN** a contributor serves the `docs/` directory with the Docsify preview tooling
- **THEN** the site loads with navigation, sidebar, and rendered Markdown content
- **AND** no build step or manual HTML editing is required to add a page

#### Scenario: Underscore-prefixed files survive publishing

- **WHEN** the site is published through GitHub Pages
- **THEN** files starting with an underscore (such as `_sidebar.md`) are served, not ignored

### Requirement: Branded Docsify navigation chrome

The documentation site SHALL brand and customize the Docsify shell with its built-in options and theme classes: a GitHub repository corner, the Pokémon 5e logo from the repository README, a site title that links to the homepage, no explicit Home entry in the sidebar, chevron sidebar controls and page/group chevrons with collapsible groups, underlined sidebar group headings, and destination-based pagination category labels displayed below each previous/next title without a separator dot, one point smaller than the PREVIOUS/NEXT text, and using the existing gray tone of their corresponding side, identifying the destination audience section.

#### Scenario: Sidebar chevrons and collapsible groups

- **WHEN** a contributor loads the site
- **THEN** the sidebar toggle and navigation entries use chevrons, group headings are underlined, and sidebar groups start expanded and can be expanded or collapsed

#### Scenario: Sidebar title links home without a Home entry

- **WHEN** the sidebar renders
- **THEN** it has no explicit Home link, and activating the "Pokémon 5e Module" title navigates to the homepage

#### Scenario: Branding and repository corner

- **WHEN** any page loads
- **THEN** the site displays the Pokémon 5e logo from the README image URL and a GitHub corner linking to the `MissingGlitch/pokemon5e-foundry-module` repository

#### Scenario: Audience-identifying pagination

- **WHEN** pagination renders previous or next links
- **THEN** each category label appears below its title, has no separator dot, is one point smaller than the `PREVIOUS`/`NEXT` text, and uses the existing gray tone of its corresponding previous or next side
- **AND** the label identifies whether the linked page belongs to `for-users/` or `for-developers/`, including when navigation crosses between sections

### Requirement: Automated preview verification

The documentation site SHALL be verifiable through automated browser checks that confirm every Docsify feature the site configures actually works, using the project's existing test tooling.

#### Scenario: Feature-by-feature browser checks

- **WHEN** the automated documentation check runs against a locally served `docs/` site
- **THEN** it confirms that pages render their Markdown content and that every configured Docsify feature (sidebar controls and collapsible groups, GitHub corner, logo, title home link, table of contents, search, pagination category labels, or any other enabled option) behaves as documented
- **AND** each check corresponds to a behavior verified against the current official Docsify documentation

#### Scenario: Dependency installation boundary

- **WHEN** verification requires a package that is not already installed
- **THEN** the need is reported to the human for installation rather than installed silently

### Requirement: Audience-based content organization

All documentation content SHALL be written in English and organized under two audience sections, `for-users/` for non-technical player-facing topics and `for-developers/` for technical contributor-facing topics, each with its own section index.

#### Scenario: Player-facing topic

- **WHEN** a topic describes observable module behavior for players or game masters
- **THEN** its page lives under `for-users/` and explains what the user sees and does, without internal implementation detail

#### Scenario: Contributor-facing topic

- **WHEN** a topic describes mechanism, internal APIs, invariants, or extension points
- **THEN** its page lives under `for-developers/` and may reference implementation details

#### Scenario: Single-audience topic

- **WHEN** a topic only applies to one audience
- **THEN** it exists only in that audience's section

### Requirement: Topic pairing and cross-linking

A topic that applies to both audiences SHALL exist in both sections using the same slug, and each version SHALL link to its counterpart.

#### Scenario: Both versions exist

- **WHEN** `for-users/<slug>.md` and `for-developers/<slug>.md` both exist
- **THEN** each page contains a link to the other version

#### Scenario: Slug identifies the topic

- **WHEN** a documentation topic corresponds to a module feature
- **THEN** its slug matches the feature name so `src/features/<feature>/` and its docs can be located from each other

### Requirement: Documentation fidelity to the system

Documentation SHALL describe the system as implemented, derived from OpenSpec artifacts, live agent memories, and the actual source code, and SHALL NOT restate normative OpenSpec requirements as its own contract.

#### Scenario: Technical page accuracy

- **WHEN** a `for-developers/` page describes a mechanism
- **THEN** its claims match the current implementation and the OpenSpec artifacts that produced it
- **AND** it explains and references behavior rather than duplicating requirement text

#### Scenario: Undocumented behavior stays undocumented

- **WHEN** no OpenSpec artifact, memory, or code evidence supports a claim
- **THEN** the claim is not written into the documentation

### Requirement: Sidebar synchronization

The documentation navigation SHALL reflect the published pages: adding, renaming, or removing a topic updates the sidebar in the same change.

#### Scenario: New topic published

- **WHEN** a new documentation page is added
- **THEN** the sidebar links to it under the correct audience section

### Requirement: Documentation generation skill

The project SHALL provide a skill that generates `docs/` pages from OpenSpec artifacts, live memories, and source code. The skill SHALL ask the human before every decision it cannot resolve from evidence, including decisions that appear obvious.

#### Scenario: Ambiguity during generation

- **WHEN** the generator faces a choice not settled by artifacts, memories, or code
- **THEN** it asks the human and waits for the answer before writing

#### Scenario: Generation inputs

- **WHEN** the generator produces a page
- **THEN** it has consulted the relevant OpenSpec change or spec, applicable memories, and the implementing source files

### Requirement: Documentation verification skill

The project SHALL provide a skill that verifies `docs/` pages against OpenSpec artifacts and the actual code. Verification SHALL run without access to the generation session's context so discrepancies are not masked by shared assumptions.

#### Scenario: Independent verification

- **WHEN** documentation has been generated
- **THEN** a separate verification pass compares each page's claims against OpenSpec artifacts and source code and reports every discrepancy

#### Scenario: Drift detected

- **WHEN** verification finds a claim that does not match the code or artifacts
- **THEN** the discrepancy is reported with its location before the documentation is considered complete

### Requirement: Memory retirement ordering

Live `.agents/memories/` content SHALL only be removed after the documentation that supersedes it has been generated and verified.

#### Scenario: Verified documentation precedes cleanup

- **WHEN** a memory's content has been turned into verified documentation
- **THEN** the memory may be retired
- **AND** memories of archived prototype changes remain preserved as historical evidence

### Requirement: Docsify usage verified against current documentation

Any Docsify configuration, deployment step, or feature used by this capability SHALL be checked against the current official Docsify documentation before being relied upon.

#### Scenario: Version-sensitive Docsify behavior

- **WHEN** a task depends on Docsify behavior, configuration, or deployment details
- **THEN** the current official documentation is consulted first
- **AND** stale or conflicting guidance is reported rather than silently applied
