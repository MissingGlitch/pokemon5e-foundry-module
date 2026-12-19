---
name: use-context7
description: Documentation lookup. Use when researching official API or library documentation, non-GitHub sources, unclear terminology, or version-specific documentation; use Context7 for discovery and structured documentation.
---

# Use Context7

Context7 retrieves indexed documentation semantically and returns structured information such as API signatures, parameters, returns, exceptions, and examples.

## When to Use

- Official API or library documentation.
- Documentation outside GitHub, including GitLab.
- Discovering documentation or a symbol when its exact URL is unknown.
- Imprecise names where related documented symbols may help identify the intended API.
- Complementing DeepWiki with official documentation.
- Non-GitHub repositories or sources unavailable to DeepWiki.

For public GitHub repositories with relevant source code, prefer DeepWiki first and use Context7 as a complement. Never use `foundryvtt/foundryvtt` (github repo) as a Foundry source: it does not contain the complete source required for reliable research.

## Workflow

1. Identify the product, authoritative documentation source, and target version.
2. Resolve the Context7 library ID before querying unless the exact ID is already known. If the library is ambiguous, resolve it and choose the most authoritative relevant source.
3. Query the resolved library with the version and exact question.
4. Do not include proprietary code, credentials, personal data, or other sensitive information.

## Foundry VTT

For Foundry public API questions:

1. Query official Foundry API documentation through Context7, explicitly requesting the target version (for example, v14).
2. Use Context7 for discovery and structured API information.
3. Verify important findings by directly fetching official versioned documentation, preferably under `/api/v14/`.
4. Consult the read-only local `Foundry v14 reference` when installed behavior, call order, side effects, implementation details, or undocumented behavior matter.
5. Distinguish public API contracts from local implementation behavior. Do not mix v13, v14, v15, or development documentation without labeling the difference. Context7 does not replace direct fetch or the local reference.

## Exact Names and Evidence

- Search the exact requested name first; only then investigate related names. Never silently replace the requested symbol.
- Distinguish the requested name, exact names found or not found in indexed documentation, related symbols, and unverified relationships. A missing result does not prove a symbol is absent everywhere.
- Context7 responses are synthesized and limited by indexed sources and version metadata. Record the source URL or library ID, product, version, and exact symbol or page.
- Treat linked official documentation as stronger evidence than generated explanations. An unversioned URL alone does not establish version-specific behavior.
- Verify version- or implementation-sensitive claims with direct fetch and the local reference where relevant.
- If Context7, direct fetch, and the local reference disagree, report the conflict and stop affected implementation work until resolved.
- Report evidence, limitations, confidence percentage, and concrete follow-up checks. Classify conclusions as directly documented, strongly inferred, or unresolved; do not treat general model knowledge or plausible synthesis as evidence.

For web documentation, combine Context7 discovery and structured documentation with direct fetch for primary-source and version-specific verification. For Foundry, consult the local read-only reference when behavior beyond the public contract matters.
