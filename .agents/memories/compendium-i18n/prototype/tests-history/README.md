# Foundry i18n prototype: runtime test notes

> HISTORICAL — frozen prototype evidence. Do not edit; live memory: [`../../CURRENT.memory.md`](../../CURRENT.memory.md). Macro snapshots per result: [`../macro-history/README.md`](../macro-history/README.md).

These notes summarize human-run Foundry v14.371 checks (Results 1–11) and automated validation (task 3.9). Each summary records the goal, observations, and limitations; original console reports are preserved in [`original-results/`](original-results/).

| Result        | Summary                                                                                   | Original report                                                                   |
| ------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1             | [Language and key-setting matrix](result-01.md)                                           | [original-result-01.txt](original-results/original-result-01.txt)                 |
| 2             | [Translated sheets, untranslated list](result-02.md)                                      | [original-result-02.txt](original-results/original-result-02.txt)                 |
| 3             | [First visible mismatch](result-03.md)                                                    | [original-result-03.txt](original-results/original-result-03.txt)                 |
| 4             | [Backend read was not the cold index request](result-04.md)                               | [original-result-04.txt](original-results/original-result-04.txt)                 |
| 5             | [`getIndex()` did not refresh the list](result-05.md)                                     | [original-result-05.txt](original-results/original-result-05.txt)                 |
| 6             | [Pack index, search, and app diverged](result-06.md)                                      | [original-result-06.txt](original-results/original-result-06.txt)                 |
| 7             | [`replaceDocument()` refreshed search, `render()` did not refresh the list](result-07.md) | [original-result-07.txt](original-results/original-result-07.txt)                 |
| 8             | [`initializeTree()` plus render refreshed the compendium list](result-08.md)              | [original-result-08.txt](original-results/original-result-08.txt)                 |
| 9             | [Route A pre-seeded the bootstrap index before `setupGame`](result-09.md)                 | [original-result-09.route-A.txt](original-results/original-result-09.route-A.txt) |
| 10            | [Route A clean-load verification](result-10.md)                                           | [original-result-10.route-A.txt](original-results/original-result-10.route-A.txt) |
| 11            | [Route A `en`→`es` reload verification](result-11.md)                                     | [original-result-11.route-A.txt](original-results/original-result-11.route-A.txt) |
| Automated 3.9 | [Formatting, lint, unit, and build validation](validation-3.9.md)                         | —                                                                                 |
