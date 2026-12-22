---
name: research
description: Research unknown behavior, APIs, repositories, tools, frameworks, or project concepts using authoritative sources. Use before using an external tool, dependency, runtime, binary, or service; when asked to investigate, find out how something works, or verify information not established in the session; when diagnosing errors or failures involving external tooling; and when verifying claims from the foundry-lead-notes skill.
---

# Research

Use this skill whenever information is not already established in the session: the user asks to investigate; you are about to use an external tool, dependency, runtime, binary, or service for the first time; you are diagnosing an error or failure involving external tooling; or you are verifying claims from the foundry-lead-notes skill.

## Procedure

1. Define the exact question, requested name, scope, and relevant product, repository, version, branch, or release. For errors or failures involving external tooling, include the exact tool name, version, error message, and operation. For Foundry VTT, the [Foundry lead notes skill](../foundry-lead-notes/SKILL.md) may be used here only to choose exact names and symbols to search; its content is unverified.
2. Before inspecting local implementation files, identify the best external source:
    - Public GitHub repository with relevant indexed source: use the [Use DeepWiki skill](../use-deepwiki/SKILL.md) first.
    - Official API or library documentation, GitLab, non-GitHub documentation, or unclear terminology: use the [Use Context7 skill](../use-context7/SKILL.md) first.
    - Other primary sources, such as official websites, specifications, release notes, issues, or repository pages: locate and use them when relevant.
3. Follow the selected skill's workflow. Search the exact requested name first; then consider alternatives without silently replacing the requested term.
4. Verify important findings with direct fetch of the relevant primary source, versioned documentation, repository file, commit, tag, or release.
5. For Foundry VTT, use Context7 and the official versioned documentation first, then consult the read-only local `Foundry v14 reference` only when installed behavior, call order, side effects, or undocumented details remain relevant. Claims from the [Foundry lead notes skill](../foundry-lead-notes/SKILL.md) (including its `references/`) are leads: confirm each one against these sources before relying on it.
6. Inspect this project's local files only after external research, and only when comparing the documented behavior with the project's actual usage.
7. Report the answer with its source evidence, links, version context, confidence, unresolved points, and useful follow-up checks. Keep documented contracts, repository behavior, project usage, and local installed behavior distinct. Mark anything that came only from the Foundry lead notes skill as unverified.
8. If resolving the issue requires installing, updating, or downloading an external dependency, package, binary, or resource, report the exact official install command to the human instead of running it yourself.
