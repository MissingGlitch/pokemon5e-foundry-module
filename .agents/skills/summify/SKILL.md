---
name: summify
description: Analyze and condense markdown context, memory, and tool-usage files in .agents/. Use after an .agents/*.md file changes to remove redundancy while preserving every vital instruction, constraint, and specific detail.
---

# Summify

## When to Use

Use this skill whenever an agent modifies a Markdown file inside `.agents/`, including context, memory, workflow, tool-usage, or instruction files.

## Procedure

1. Identify the changed `.md` file and read it in its entirety, including frontmatter, headings, lists, examples, links, and code blocks.
2. Determine the file's purpose, required behavior, constraints, exceptions, references, and other information that must remain explicit.
3. Rewrite the file in place, using the shortest clear wording that preserves all vital information and its original meaning.
4. Remove duplicated statements, unnecessary prose, obsolete wording, and redundant examples. Do not remove details merely because they appear obvious.
5. Preserve the existing format, heading hierarchy, frontmatter fields, links, file paths, commands, identifiers, and required terminology unless changing them is necessary to remove redundancy.
6. Check the complete rewritten file against the original to ensure no requirement, exception, dependency, or actionable detail was lost.

## Rules

- Summarize the entire file, not only the recently changed section.
- Keep instructions specific, unambiguous, and actionable.
- Do not invent, infer, or silently change project policy.
- Do not modify unrelated files or create a separate summary file.
- Keep the result in English unless the source file intentionally uses another language for user-facing content.

## Output

The original `.md` file must contain the condensed version after the skill completes. The rewritten file must remain self-contained and usable without consulting the previous version.
