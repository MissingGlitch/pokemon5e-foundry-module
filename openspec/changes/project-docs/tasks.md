# Tasks

## 1. Docsify Site Infrastructure

- [x] 1.1 Consult the current official Docsify documentation (Context7 `/docsifyjs/docsify` and/or direct fetch of docsify.js guide) for `index.html` bootstrap configuration, `_sidebar.md`/`_navbar.md` behavior, `.nojekyll` requirements, and GitHub Pages `/docs` deployment; record the verified facts used by later tasks.
- [x] 1.2 Create the `docs/` infrastructure: `index.html` with `window.$docsify` configuration (dark theme, `index.md` homepage, `loadSidebar`, `subMaxLevel`, plugins `search`, `copy-code`, `zoom-image`, `pagination` from CDN, no `_navbar.md`), `.nojekyll`, `_sidebar.md` with For Users / For Developers sections, `index.md` landing page, and `for-users/index.md` + `for-developers/index.md` section indexes — all in English; serve `docs/` locally for preview (prefer a zero-dependency static server such as Node's built-in `http` or `vite preview`; if `docsify-cli` or any package is required, report the exact install command to the human instead of installing it).
- [x] 1.3 Add automated browser checks as Playwright e2e tests under `tests/e2e/` (using the existing `@playwright/test` setup and `.devconfig/playwright.config.js` conventions, ideally via its `webServer` option to auto-serve `docs/`) that verify every Docsify feature the site configures: Markdown rendering, sidebar sections and links, table of contents, search, copy-code, zoom-image, and pagination behavior, plus relative link resolution — one check per documented behavior, derived from the official Docsify docs consulted in task 1.1. Run them on Chromium only locally (the original developer's machine is not especially powerful; the full browser matrix remains for CI) and confirm all checks pass.
- [x] 1.4 Apply the Docsify branding and navigation chrome in `docs/index.html` and `docs/_sidebar.md`: add body classes `sidebar-toggle-chevron`, `sidebar-chevron-left`, and `sidebar-group-underline`, enable `collapsibleSidebarGroups: true`, configure the GitHub corner, set `logo` to the README title image URL (`https://github.com/user-attachments/assets/a0396fd5-6e85-4083-82c9-a127b16dfbba`), add destination-based audience category labels to pagination, and remove the Home entry from `_sidebar.md` while keeping the title linked home; extend the Playwright e2e docs checks to verify each behavior and run the focused validation.
- [ ] 1.5 Refine pagination audience category labels in `docs/index.html` and `tests/e2e/docs.e2e.test.js`: place the category below the previous/next title, remove the separator dot, render it one point smaller than the `PREVIOUS`/`NEXT` text, and match each side's existing gray tone; update the Playwright assertions and run focused validation.

## 2. Documentation Skills

- [x] 2.1 Create `.agents/skills/generate-docs/SKILL.md`: defines inputs (relevant OpenSpec change/spec artifacts, live `.agents/memories/` entries, implementing source files), mandatory human questions before every decision including obvious ones, English-only output, `for-users/` vs `for-developers/` audience rules, slug pairing with reciprocal cross-links, `_sidebar.md` synchronization, and the rule that docs explain/reference behavior without duplicating normative OpenSpec requirements.
- [x] 2.2 Create `.agents/skills/verify-docs/SKILL.md`: defines an independent pass that compares each `docs/` page against OpenSpec artifacts and actual source code, reports every discrepancy with file/claim locations, and states that it must run in a session separate from generation so shared context cannot mask errors.

## 3. Proof-of-Concept Documentation

- [x] 3.1 Run the `generate-docs` skill against the archived `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/` change and its referenced memories to produce `for-users/` and `for-developers/` pages for the compendium i18n prototype topic (shared slug, reciprocal links, sidebar updated); answer the skill's questions as they arise.
- [x] 3.2 In a separate session, run the `verify-docs` skill against the generated pages; fix every reported discrepancy and re-run verification until clean.
- [x] 3.3 Run repository validation on the new files (`pnpm run format`, `pnpm run lint` where applicable) and confirm the Docsify preview still renders all pages and navigation links correctly.

## Workflow follow-up

- Human manually activates GitHub Pages with source `main` branch `/docs` folder when ready (outside this change).
- Live `.agents/memories/` entries are retired only after their corresponding docs are verified; archived prototype memories remain preserved.
