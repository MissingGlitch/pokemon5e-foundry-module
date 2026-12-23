# Design

## Context

The project has no public documentation. All durable knowledge currently lives in `.agents/memories/` (live working memory) and `openspec/changes/archive/` (frozen change records); `openspec/specs/` is still empty because the only finished change was archived without spec sync. The user wants a versioned, agent-maintainable documentation site that later feeds a GitHub Page, plus a repeatable workflow — implemented as two skills, not autonomous agents — that generates docs from OpenSpec artifacts and memories and then verifies them independently.

Docsify was selected by the user after comparing GitHub Wiki (separate `repo.wiki.git`, no versioning with code, invisible to agents), a plain `docs/` folder without a site (no navigation/search experience), and static-site generators such as VitePress/Docusaurus (build tooling overhead unjustified now; Markdown stays portable if migrated later). Official Docsify documentation was consulted via Context7 (`/docsifyjs/docsify`); all Docsify behavior used by this change must be re-verified against current official docs at implementation time.

## Goals / Non-Goals

**Goals:**

- A working Docsify site under `docs/` previewable locally and publishable via GitHub Pages `/docs` source.
- English-only content split into `for-users/` and `for-developers/` audience sections.
- Two repo skills (`generate-docs`, `verify-docs`) encoding the documentation workflow.
- A proof-of-concept page set generated from the archived `compendium-i18n-prototype` change.

**Non-Goals:**

- Activating GitHub Pages (manual repository setting, done later by the human).
- Migrating or deleting live memories — this change defines the ordering rule; retirement happens per future documentation run.
- Documenting the compendium i18n runtime itself (that belongs to the upcoming `compendium-i18n` change; the prototype page set is a workflow test, not final i18n documentation).
- Multi-language documentation.
- Runtime module code changes.

## Decisions

- **Docsify over alternatives** -> No build step, Markdown-native, GitHub Pages `/docs` deploy is configuration-only, and content remains plain Markdown portable to any future generator. GitHub Wiki was rejected because it is a separate repository whose commits can never align with code releases and which agents cannot see inside the repo tree.
- **Audience-first trees (`for-users/`, `for-developers/`) over topic-first folders** -> The two audiences have different mental models and browsing patterns; separate trees give each its own index and sidebar section. Topic correspondence is preserved by shared slug plus mandatory reciprocal links, which is cheaper than nested per-topic folders in the Docsify sidebar.
- **English-only content** -> Matches the OpenSpec rule that all `openspec/` Markdown is English, so artifacts feed the generator without translation.
- **Skills, not agents** -> The workflow is a repeatable documented procedure; `.agents/skills/<name>/SKILL.md` files fit the project's existing skill system. Two skills rather than one: `generate-docs` (reads proposal/design/spec/tasks + memories + code, always asks the human before deciding, writes pages) and `verify-docs` (independent pass comparing pages against artifacts and code). The user runs verification in a separate session so the verifier lacks the generator's context and cannot rubber-stamp its assumptions.
- **Proof-of-concept from the archived prototype** -> `compendium-i18n-prototype` is frozen, rich in evidence, and already archived, making it the ideal fixture to exercise both skills before real feature docs exist.
- **Preview serving without new dependencies** -> Playwright is already installed (`@playwright/test` 1.66 with `test:e2e` configured), so browser verification needs no new test framework. For serving `docs/` locally, prefer a zero-dependency static server (Node built-in `http` or Playwright's `webServer` option against the docs folder); `docsify-cli` is the canonical alternative but requires a devDependency the human must install — agents report the need instead of installing.
- **Resource-conscious test configuration** -> Development happens on a machine that is not especially powerful and is quite old, so docs checks run on Chromium only locally; the full multi-browser matrix stays available for CI but is not the default local run. Docsify renders client-side, so happy-dom/Vitest DOM tests are unsuitable — Playwright e2e is the correct tier.
- **Automated preview checks are required, not optional** -> The user considers rendered-page verification important; the Playwright suite is a tracked task, not a nice-to-have. Coverage is feature-driven: every Docsify option the site enables gets a dedicated check derived from the current official Docsify documentation, so configuration mistakes surface as failing tests rather than silent breakage.
- **Docsify look and feel (decided with the user)** -> Dark theme, `index.md` as homepage (not `README.md`, keeping the `docs/` folder clean in the repo browser), no `_navbar.md` (sidebar-only navigation), and plugins `search`, `copy-code`, `zoom-image`, and `pagination` loaded from CDN. Comments and analytics plugins were rejected as unnecessary for module documentation.
- **Branding and sidebar chrome** -> `name: 'Pokémon 5e Module'` stays a clickable home link and the explicit `Home` entry is removed from `_sidebar.md`; the sidebar uses the Docsify theme body classes `sidebar-toggle-chevron`, `sidebar-chevron-left`, and `sidebar-group-underline` with `collapsibleSidebarGroups: true` (groups start expanded because `collapseSidebarGroups` stays at its default `false`) so the toggle, page links, and group titles use chevrons and group headings are underlined. `repo` points the GitHub corner at `MissingGlitch/pokemon5e-foundry-module`, and `logo` hotlinks the Pokémon 5e title image from the README (`https://github.com/user-attachments/assets/a0396fd5-6e85-4083-82c9-a127b16dfbba`) rather than adding a copied asset file.
- **Audience-aware pagination** -> Matching slugs repeat in `for-users/` and `for-developers/`, so pagination labels show the destination page's audience section (`For Users` or `For Developers`) below the previous/next title, including cross-chapter links. The labels have no separator dot, use type one point smaller than the `PREVIOUS`/`NEXT` text, and match the existing gray tone of their corresponding previous or next side. The existing `docsify-pagination` plugin has no category option, so the category is added as a block-level `::after` pseudo-element with inline CSS in `index.html` keyed to pagination link destinations; no new plugin or file is needed.

## Risks / Trade-offs

- **Docs drift from code over time** -> Mitigated by the mandatory verify skill and the memory-retirement ordering rule; residual risk accepted because docs are downstream of specs and code.
- **Generator hallucination** -> Mitigated by requiring evidence consultation (artifacts, memories, code) and mandatory human questions even when the answer seems obvious.
- **Docsify is client-side rendered** -> Search engines and some tooling see raw Markdown; acceptable for a contributor/player wiki. If SEO or static HTML ever matters, the Markdown porting path to a generator remains open.
- **`_sidebar.md` manual sync** -> Required by spec to change in the same commit as content; the skills enforce the checklist.
- **Docsify version drift** -> Spec requires consulting current official Docsify docs before relying on any behavior; Context7/fetch used during planning, re-verified during implementation.
- **Preview tooling choice** -> If no zero-dependency serving option works, `docsify-cli` must be installed by the human; the task reports the exact command instead of installing it.
- **Custom Docsify chrome depends on theme and plugin markup** -> Sidebar classes, GitHub corner, logo, and pagination category labels rely on Docsify theme/plugin DOM and CSS; the Playwright suite checks each feature and must be re-verified against official Docsify documentation when upgrading. Hotlinking the README logo URL adds an external GitHub asset dependency, accepted in exchange for not copying the image.

## Migration Plan

1. Create `docs/` infrastructure and verify local preview.
2. Create the two skills.
3. Run `generate-docs` against the archived `compendium-i18n-prototype` change to produce the proof pages.
4. Run `verify-docs` in a separate session; fix reported discrepancies.
5. Human activates GitHub Pages manually when ready (out of scope here).

## Open Questions

None.
