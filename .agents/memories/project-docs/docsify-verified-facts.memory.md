# Docsify Verified Facts (project-docs)

> Verified 2026-12-22 for OpenSpec change `project-docs` task 1.1 against current official Docsify v5 docs and plugin READMEs. Re-check before relying on behavior-sensitive details.

## Versions and official sources

- `docsify@5.1.0` is the latest npm release (registry.npmjs.org/docsify/latest); docsify.js.org documents v5.
- Sources consulted: `docsify.js.org/{quickstart,configuration,adding-pages,themes,plugins,deploy,v5-upgrade}.md`, Context7 `/docsifyjs/docsify`, `docsify-copy-code` README (latest 3.0.2), `docsify-pagination` README (latest 2.10.1).

## Bootstrap (`docs/quickstart.md`)

- `<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/docsify@5/dist/themes/core.min.css">` in `<head>`.
- `<body class="loading">`, `<div id="app"></div>`, config script `window.$docsify = {...}`, then `<script src="//cdn.jsdelivr.net/npm/docsify@5"></script>` (or `//cdn.jsdelivr.net/npm/docsify@5/dist/docsify.min.js`).
- Load plugin scripts after the Docsify script.
- Pinning major version `@5` is recommended by the official docs.

## Theme (`docs/themes.md`)

- v5 core theme plus add-ons loaded after it.
- Dark mode add-on: `//cdn.jsdelivr.net/npm/docsify@5/dist/themes/addons/core-dark.min.css`. Without a `media` attribute it is always dark; with `media="(prefers-color-scheme: dark)"` it follows the OS.
- v4 themes (vue, buble, dark, pure) are replaced by core + add-ons.

## Configuration (`docs/configuration.md`)

- `homepage`: default `'README.md'`; set `homepage: 'index.md'` for an `index.md` homepage.
- `loadSidebar: true`: loads `_sidebar.md`; `loadNavbar` defaults to `false` (no `_navbar.md` when omitted).
- `subMaxLevel`: default `0` (disabled); `subMaxLevel: 2` adds heading TOC entries to the custom sidebar. Ignore a heading with `<!-- {docsify-ignore} -->`; ignore all with `<!-- {docsify-ignore-all} -->` on the first heading.
- `relativePath`: default `false`; when `true`, links resolve relative to the current page context.
- `routerMode`: default `'hash'`; hash URLs (`/#/path`); recommended for GitHub Pages. History mode needs rewrite rules and `alias` for `_sidebar.md`.
- `alias`: route aliases; `'/.*/_sidebar.md': '/_sidebar.md'` forces the root sidebar for nested pages.
- `name`, `nameLink`, `repo`, `logo` options exist; `logo` only shows when `name` is set.
- Page `<title>` comes from the selected sidebar item; optional title after filename: `[Guide](guide.md 'Title')`.
- Nested sidebars: `_sidebar.md` is loaded from the current directory, falling back to parent directories; the root `_sidebar.md` is found from nested pages by fallback (or via `alias`).
- `docs/README.md => /`, `docs/guide.md => /#/guide`, `docs/zh-cn/README.md => /#/zh-cn/`, `docs/zh-cn/guide.md => /#/zh-cn/guide`.

## Plugins (`docs/plugins.md`, `docs/v5-upgrade.md`)

- Search: `//cdn.jsdelivr.net/npm/docsify@5/dist/plugins/search.min.js`; `search: 'auto'` default; object options include `placeholder`, `noData`, `paths`, `depth`, `namespace`, `maxAge`; indexed in IndexedDB; diacritics ignored.
- Zoom image: `//cdn.jsdelivr.net/npm/docsify@5/dist/plugins/zoom-image.min.js`; medium-zoom; exclude with `![](image.png ':no-zoom')`.
- Copy code: `//cdn.jsdelivr.net/npm/docsify-copy-code/dist/docsify-copy-code.min.js`; adds a hover button to code blocks; config `copyCode: { buttonText: 'Copy to clipboard', errorText: 'Error', successText: 'Copied' }` (defaults).
- Pagination: `//cdn.jsdelivr.net/npm/docsify-pagination/dist/docsify-pagination.min.js`; config `pagination: { previousText: 'PREVIOUS', nextText: 'NEXT', crossChapter: false, crossChapterText: false }` (defaults); labels may be locale objects keyed by route prefix.

## GitHub Pages (`docs/deploy.md`, `docs/quickstart.md`)

- Recommended layout: `docs/` subfolder of `main`; select `main branch /docs folder` as Pages source.
- `.nojekyll` in `docs/` is required so GitHub Pages serves underscore-prefixed files (`_sidebar.md`, `_navbar.md`).
- Preview: `docsify serve docs` needs global `docsify-cli` (`npm i docsify-cli -g`); alternatively any static server over `docs/`, e.g. Python `python -m http.server 3000` from `docs/`. A zero-dependency Node static server is acceptable.
