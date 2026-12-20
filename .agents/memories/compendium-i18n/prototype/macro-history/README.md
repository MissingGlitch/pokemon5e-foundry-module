# Prototype macro history (frozen)

> Historical snapshots of the diagnostic macros used during the feasibility prototype. Do not edit. Each `.json` is the original Foundry export with its embedded `command`; repo-root `macros/` (gitignored, local only) holds runnable copies of the final macros.

## Contents and mapping

| File | Result(s) | Original Foundry macro |
| --- | --- | --- |
| `locate-getdocuments/01-full-documents.json` | Pre-result (evidence base) | `Ubicar _getDocuments (1): Para documentos completos` |
| `locate-getdocuments/02-index-records.json` | Pre-result (evidence base) | `Ubicar _getDocuments (2): Para índices` |
| `locate-getdocuments/03-ui-index.json` | Pre-result (evidence base) | `Ubicar _getDocuments (3): Índice en UI` |
| `locate-getdocuments/03a-ui-index-retry.json` | Pre-result (evidence base) | `Ubicar _getDocuments (3A): Índice en UI, try 2` |
| `r01-route1-verify-v01.json` | Result 1 | `verify v1` (Route 1) |
| `r02-route1-verify-v02.json` | Result 2 | `verify v2` (Route 1) |
| `r03-r04-route1-verify-v03.json` | Results 3 and 4 | `verify v3` (Route 1) |
| `r05-route1-verify-v04.json` | Result 5 | `verify v4` (Route 1) |
| `r06-route1-verify-v05.json` | Result 6 | `verify v5` (Route 1) |
| `r07-route1-verify-v06.json` | Result 7 | `verify v6` (Route 1) |
| `r08-route1-verify-v07.json` | Result 8 | `verify v7` (Route 1); equals `macros/verify-compendium-i18n-prototype.js` |
| `r09-routea-verify-v01.json` | Result 9 | `verify v1` (Route A); equals `macros/probe-route-a-observations.js` |
| `r10-routea-verify-v02.json` | Result 10 | `verify v2` (Route A) |
| `r11-routea-verify-v03.json` | Result 11 | `verify v3` (Route A); equals `macros/verify-route-a-startup.js` |

## Notes

- Route 1 `verify v3` and `verify v4` have byte-identical `command` text (only name, UUID and timestamps differ). The mapping above (v3 for Results 3–4, v4 for Result 5) is inferred from creation times and result content, not remembered by the author; if it was different, only the `r03-r04`/`r05` labels change.
- Route 1 has 7 versions for 8 results because one macro was reused across two runs while only feature files changed.
- Results and original console reports live in [`../tests-history/`](../tests-history/); `_getDocuments` technical evidence is in [`../evidence.memory.md`](../evidence.memory.md).
- The folder is named `macro-history/` (not `macros/`) because `.gitignore` ignores every `macros` directory at any depth.
