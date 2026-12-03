---
name: setup-project
description: >
  Use when starting a new project in Antigravity. Gather requirements,
  approve a stack and structure, scaffold only after approval, initialize
  project guidance, and verify the result.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Process

1. Inspect the destination and ask only for requirements that cannot be
   inferred: product goal, users, required capabilities, deployment context,
   and material constraints.
2. Propose the smallest suitable stack, structure, core data or request flow,
   commands, and testing approach. Reuse decisions already approved; obtain
   approval for unresolved material choices before scaffolding.
3. Scaffold with the ecosystem's standard tool when appropriate. Avoid extras
   outside the approved scope and do not initialize Git or external services
   unless explicitly requested.
4. Invoke the `scan-project` skill from this plugin in **Initialize** mode to create concise docs,
   `.agents/rules/project-guidance.md`, and any separately approved project skills.
5. Run relevant build, typecheck, lint, tests, or a focused smoke check. Report
   the commands, results, changed files, and any missing external prerequisite.

Confirm destructive actions, external writes, protected configuration,
credentials, purchases, or scope expansion when not already authorized.
