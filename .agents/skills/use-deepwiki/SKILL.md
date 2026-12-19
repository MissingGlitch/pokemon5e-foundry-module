---
name: use-deepwiki
description: Repository research. Use when investigating implementation, usage, structure, dependencies, or version history in a public GitHub repository with relevant indexed source code; prefer DeepWiki over Context7 for repository research.
---

# Use DeepWiki

DeepWiki is an AI-assisted research MCP for public, indexed GitHub repositories.

## When to Use

Use DeepWiki when the target is a public GitHub repository, the relevant source is expected to be available, and the question concerns implementation, usages, structure, dependencies, or version history.

Before querying:

1. Confirm the repository is public and identify it as `owner/repo`.
2. Confirm it contains the relevant source or documentation.
3. Identify the target branch, tag, release, or version.
4. For `foundryvtt/dnd5e`, run `.agents/scripts/check-latest-versions.mjs` first and explicitly request its reported latest official stable dnd5e version; do not let the repository or DeepWiki choose the version.
5. Do not include proprietary code, credentials, personal data, or other sensitive information.
6. Use the DeepWiki repository-question tool and prepend the required prompt below to every query, followed by the task-specific question and context.

Do not use DeepWiki for private, unavailable, non-indexed, non-GitHub, or irrelevant repositories. Do not use `foundryvtt/foundryvtt` for Foundry research because it lacks the complete source needed for reliable investigation. For Foundry, use Context7, direct fetch, and the read-only local `Foundry v14 reference`. For other public GitHub repositories with relevant source, especially `foundryvtt/dnd5e`, prefer DeepWiki to conserve Context7 usage; use Context7 when official documentation or missing information is needed.

## Required Query Prefix

```text
This is an evidence-first investigation, not a request for speculation or code changes.

Focus specifically on the requested repository version, branch, or tag, and distinguish it from other versions and development branches. Do not trust snapshots, generated documentation, cached summaries, or file indexes as proof of current behavior. Investigate the repository source available to you and, where relevant, check commits, tags, branch history, diffs, and blame.

Search the exact requested symbols and relevant alternatives. Distinguish between: exact symbol found, exact symbol not found in the searched source scope, and absence not established because access or search was incomplete.

For every important claim, provide the file path, exact symbol, line number or short source fragment when available, and the branch, tag, commit, or version context. Cite relevant source locations, documentation, commits, or search results. Label each major claim as directly verified, strongly inferred, or unresolved, and include an individual confidence percentage.

Do not invent facts or claim that a symbol is absent merely because it is missing from a snapshot, release note, generated page, or incomplete index. Report all supported partial findings. If a detail cannot be verified, state what was checked, what remains unknown, and the most useful available information. Ask for missing context only after reporting supported findings.

For each major uncertainty, suggest concrete follow-up checks, such as inspecting a named file or directory, searching a module, checking developer tools, adding a targeted log, or running a focused test. If code excerpts are necessary, provide only relevant fragments and identify their exact source. Preserve original naming and structure. Propose no code changes unless explicitly requested.
```

## Evaluate and Report

- Treat paths, symbols, fragments, version identifiers, commits, and history in the response as leads to verify, not proof DeepWiki performed every requested operation.
- Classify conclusions as directly verified, strongly inferred, or unresolved.
- Answers based only on snapshots, indexes, release notes, generated documentation, or general knowledge are incomplete. Do not infer non-existence from an incomplete search.
- If source locations or version context are missing, mark implementation claims unverified or inferred.
- Report evidence, limitations, confidence percentages, and concrete follow-up checks.
