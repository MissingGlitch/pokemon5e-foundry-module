---
name: safe-shell-commands
description: MUST be loaded BEFORE running any ad-hoc shell command or pipeline for reading, filtering, or inspecting files, status, or output. Ban inline awk/sed and code interpreters (node -e, node -p, perl -e, python -c, ruby -e, php -r, shell -c/eval) when a fixed-purpose command can do the task; if none exists, stop, explain, and wait for explicit human approval. Applies especially to commands that may be approved with "always allow".
---

# Safe shell commands

Choose the narrowest command that can complete the terminal task, preferably a fixed-purpose tool or an existing CLI option. A command that executes arbitrary code supplied as an argument is risky to approve and must not replace a safe alternative.

## Load before acting

- Load this skill before composing any ad-hoc shell command, pipeline, or chain, even simple-looking reads, counts, or group-by summaries.
- Never run an inline `awk`/`sed` program or code interpreter for these tasks; do not treat "simple" or "read-only" scripts as an exception.

## Before running a command

1. Check whether the tool already has a concise mode or flag for the needed data (`--json`, `--quiet`, `--short`, `--porcelain`, `--stat`, `-m1`, etc.).
2. Prefer a fixed-purpose command that performs only the intended operation (for example `openspec list --json`, `git status --short`, `grep`, `head`, `jq`).
3. Keep commands direct and easy to allow-list. Do not wrap them in `sh -c`, `bash -c`, `zsh -c`, or `eval`.
4. Do not replace one arbitrary-code interpreter with another. Avoid `node -e`, `node -p`, `perl -e`, `python -c`, `ruby -e`, `php -r`, and inline `awk`/`sed` programs; use `cut`, `sort`, `uniq`, `grep`, `head`, and `jq` instead.
5. If no installed fixed-purpose tool can do the task, stop, explain to the human the task, why no safe alternative works, and the exact command you would need, and wait for explicit approval before running any interpreter or inline `awk`/`sed`. Report the exact official install command for missing tools and do not install them yourself.

## Common substitutions

- JSON extraction or filtering: use `jq` with a fixed filter instead of an interpreter script, or the producing CLI's own compact flag/output.
- Status summaries: use the tool's own CLI output (`openspec list --json`, `git status --short`) before parsing richer output.
- First match or next line: use `grep -n -m1 -F -- '<text>' <file>` or `head -n 1` instead of a script.
- Simple transformations: prefer `cut`, `sort`, `uniq`, `grep`, and `jq` instead of `awk`/`sed` programs.

## OpenSpec progress example

To read OpenSpec apply progress, do not pipe `openspec instructions apply --change "<name>" --json` into `node -e` (or another interpreter) just to extract fields.

Prefer:

```sh
openspec list --json
grep -n -m1 -F -- '- [ ]' openspec/changes/<name>/tasks.md
```

When exact field filtering is needed and `jq` is available:

```sh
openspec instructions apply --change "<name>" --json \
  | jq '{state, progress, next: ([.tasks[] | select(.done | not)][0])}'
```

The OpenSpec apply workflow still requires rerunning `openspec instructions apply --change "<name>" --json` after marking a task; use the safe form above for filtered status reads.

## Boundaries

- This rule targets ad-hoc terminal one-liners used for simple reads, filtering, or inspection. It does not forbid normal project tooling such as `pnpm run test`, `pnpm run lint`, or module scripts.
- Prefer read-only commands; avoid flags that write, delete, install, or mutate state unless the task requires it.
