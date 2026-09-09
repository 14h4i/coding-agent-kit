---
name: coding-agent-skill-creator
description: >
  Use when the user asks to create or update a reusable Codex skill,
  or when another workflow supplies project-skill context. Produce a focused,
  discoverable skill with only the resources its behavior requires.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.0 -->

## Inputs

Accept an interactive request or a context object containing any known fields:
`name`, `location`, `purpose`, `triggers`, `inputs`, `outputs`,
`reference_file`, and `pattern_notes`. Infer safe details from repository
evidence; ask only for missing information that materially changes behavior.

## Process

1. Define the behavior and boundaries. Choose a short lowercase kebab-case name
   that reflects the user's domain, not the kit brand. Write a discriminating
   description that says both what the skill does and when it should trigger.
2. Read real project references when available. Do not invent conventions that
   repository evidence can settle.
3. Choose location: repo `.agents/skills/` or personal
   `~/.agents/skills/`. Prefer repo scope for project-specific behavior.
4. Create the smallest useful `SKILL.md`. Assume the agent already understands
   general software engineering; include only workflow, domain knowledge,
   constraints, outputs, and verification that change its decisions.
5. Use progressive disclosure when the skill needs supporting material:
   - `references/` for detailed knowledge loaded on demand.
   - `scripts/` for deterministic or repeatedly reimplemented operations.
   - `assets/` for output resources, not instructions.
   Keep references one level from `SKILL.md` and add no folder without a real
   use case.
6. For Codex, add `agents/openai.yaml` with quoted interface strings and a short default prompt that explicitly names `$<skill-name>`.
7. Validate frontmatter, paths, references, and trigger distinction. For changed
   behavior, exercise relevant success and failure cases when practical; scale
   checks to the change. Prose string matching is not behavioral validation.

The skill body may use the structure best suited to its job; do not force every
skill into identical Pattern, Template, Steps, and Verify sections. Report the
location, resources created, validation performed, and any assumption.
