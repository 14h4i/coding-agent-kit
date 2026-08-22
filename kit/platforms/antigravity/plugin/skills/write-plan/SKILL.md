---
name: write-plan
description: >
  Use after an approved design exists, or when the user asks to write or break
  down an implementation plan. Read the design first and produce executable,
  independently verifiable tasks with preserved cross-task contracts.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.4.0 -->

## Prerequisite

Use an approved `docs/plans/*-design.md`. If no matching design exists for
feature work, stop and use the `brainstorm-feature` skill from this plugin. Do not reconstruct a
missing design from chat history or a task list.

## Process

1. Select and read the full design. Ask only if multiple designs plausibly
   match.
2. Inspect the relevant current code and map every file to its responsibility.
3. Write the plan with this header:

```md
# <Feature> Implementation Plan

**Goal:** <observable outcome>
**Design:** `<exact path to the approved design>`
**Global Constraints:** <compatibility, safety, and scope rules across tasks>

## File Map
- `<path>` - <responsibility>
```

4. Create tasks around independently verifiable deliverables, not arbitrary
   micro-steps:

```md
## Task N: <short title>
- [ ] Status

**What** - exact files and outcome.
**How** - concrete implementation details.
**Inputs/Outputs** - required when another task depends on this task.
**Verify** - command, test, or observable check.
```

5. Check that every design requirement maps to a task, interfaces agree across
   tasks, and no task contains unfinished placeholders or indirect instructions
   such as "similar to Task N".
6. Save `docs/plans/YYYY-MM-DD-<feature-name>-plan.md` and verify it exists.

Use the `implement-task` skill from this plugin for one checkpointed task or
the `implement-plan` skill from this plugin when the user explicitly wants all remaining tasks.
Run the `review-feature` skill from this plugin separately after implementation.
