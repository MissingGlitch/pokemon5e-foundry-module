# Memory: Compendium i18n

> Map of compendium-i18n memory. Two lanes: live memory for the formal implementation, and frozen prototype evidence. Do not edit the frozen lane.

| Lane          | Path                                     | Status                                                                                                                                                           |
| ------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Live          | [`CURRENT.memory.md`](CURRENT.memory.md) | Updated during the formal implementation; holds current decisions and constraints.                                                                               |
| Frozen        | [`prototype/`](prototype/)               | Historical only. Runtime test results, original console reports, `_getDocuments` technical evidence, and macro history from the completed feasibility prototype. |
| Live (future) | [`implementation/`](implementation/)     | Home for formal-implementation verification artifacts as they are produced.                                                                                      |

## Prototype (frozen)

- OpenSpec change archived without spec sync: `openspec/changes/archive/2026-12-20-compendium-i18n-prototype/`.
- Runtime results and original reports: [`prototype/tests-history/`](prototype/tests-history/).
- `_getDocuments` technical evidence: [`prototype/evidence.memory.md`](prototype/evidence.memory.md).
- Macro history (complete: pre-result location probes plus one Foundry export per Result, mapping in its README): [`prototype/macro-history/`](prototype/macro-history/).

Historical references inside the archived OpenSpec change still point to the pre-reorganization paths (`.agents/memories/i18n-tests-results/…`); they are kept as-is.
