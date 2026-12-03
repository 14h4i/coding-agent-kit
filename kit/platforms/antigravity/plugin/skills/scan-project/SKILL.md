---
name: scan-project
description: >
  Use to understand an unfamiliar project or initialize durable project
  guidance in Antigravity. Default to read-only analysis; write docs and
  guidance only when initialization is explicitly requested.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Choose a Mode

- **Analyze** is the default for "understand", "scan", "analyze", review, or
  pre-change context gathering. Read and report; do not create project files.
- **Initialize** applies when the user explicitly asks to initialize project
  docs/guidance, or when the `setup-project` skill from this plugin delegates that mode.

If intent is unclear, stay in Analyze mode. Analyze may recommend Initialize as
an optional next step under the criteria below.

## Analyze

1. Read the root, README, manifests, directory structure, existing docs,
   .agents/rules/project-guidance.md, and configuration that reveals commands or conventions.
   Exclude generated/vendor directories and never read secret values.
   Reuse current retained context; use targeted searches and excerpts to fill
   gaps instead of dumping every file or repeating an unchanged scan.
2. Identify stack and versions, commands, directory responsibilities, core
   flows, naming/import conventions, test strategy, protected areas, and
   repeated workflows that may justify project skills.
3. Report architecture, conventions, commands, important risks, and remaining
   uncertainty with file evidence. Do not write files in this mode.
4. Check whether durable project guidance is absent or materially incomplete.
   If so, end with one concise optional next step to rerun this workflow in
   Initialize mode and name only the main artifacts it would create or update.
   Omit this suggestion when guidance is already adequate. Do not initialize
   without an explicit request.

## Project Skill Recommendations

- Suggest no skill unless repository evidence shows a repeated, project-specific
  workflow that benefits from reusable guidance.
- Do not duplicate an existing kit or repository skill, and do not package
  generic software-engineering knowledge as a project skill.
- Prioritize at most 1-3 recommendations. For each, state the proposed domain
  name, trigger, supporting repository paths, and concrete reusable outcome.
- A recommendation never authorizes creation. Obtain approval for project skills,
  including in Initialize mode; reuse approval already given for those skills.

## Initialize

1. Complete Analyze first.
2. Create or update only durable, evidence-backed material:
   - `docs/architecture.md` for structure and core flows.
   - `docs/conventions.md` for commands and established patterns.
   - `docs/flows.md` only when meaningful system or user flows exist.
   - `docs/plans/` for future design and plan artifacts.
   - `.agents/rules/project-guidance.md` for concise project-specific guidance.
3. Preserve user-authored content and update existing docs instead of creating
   duplicates. Do not edit Antigravity settings, hooks, sidecars, or MCP configuration during initialization.
4. Apply the recommendation policy above to repo-scoped skills under
   `.agents/skills/`; use project-domain names, not the kit brand.
5. For each approved skill, provide a real reference when available and invoke
   the `skill-creator` skill from this plugin.

Report the mode used, evidence found, files changed if any, verification, and
approved or suggested project skills.
