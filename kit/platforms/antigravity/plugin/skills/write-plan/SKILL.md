---
name: write-plan
description: >
  Use after an approved design doc exists, or when the user says "write a
  plan" or "break this down into tasks" after brainstorming. Read the
  approved docs/plans/*-design.md first, then produce a file-by-file plan with
  executable tasks and no placeholders.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.3.0 -->

## Prerequisites

Expect an approved design doc from the `brainstorm-feature` skill from this
plugin:

- `docs/plans/*-design.md`

If no design doc exists for a non-trivial feature, stop and use the
`brainstorm-feature` skill from this plugin first. A clear user spec can make
the design doc short, but it does not replace the design doc.

## Process

### Step 1 - Select and Read the Design Doc

- If the user specifies a design doc, use it.
- Otherwise, use the most relevant `docs/plans/*-design.md`; if several could
  match, ask which one to use.
- Read the design doc before planning.

Stop if no matching design doc exists.

### Step 2 - Map Files

List every file that will be created or modified and each file's
responsibility. Get this decomposition right before writing tasks.

### Step 3 - Break Into Tasks

Each task should be small enough to implement and verify independently.

Use this format:

```md
## Task N: <short title>
- [ ] Status

**What** - file(s) touched and the change.

**How** - actual code or exact edits, not vague instructions.

**Verify** - command, test, or manual check.
```

The checkbox is mechanical. The `implement-task` skill from this plugin flips it when the
task is done.

### Step 4 - Avoid Plan Failures

Do not write:

- TBD, TODO, or "fill in later".
- "Add validation" without the actual validation.
- "Add error handling" without the actual behavior.
- "Write tests" without the test shape.
- "Similar to Task N".
- References to undefined types, functions, or files.

### Step 5 - Self-Review

Check:

- Every design doc requirement maps to a task.
- Every task has concrete implementation details.
- File responsibilities remain coherent.
- The plan stays within scope.

### Step 6 - Save

Save to `docs/plans/YYYY-MM-DD-<feature-name>-plan.md`.

## After the Plan

Use the `implement-task` skill from this plugin to execute one task at a time.
This is the safer default when review checkpoints matter.

Use the `implement-plan` skill from this plugin only when the approved plan is
clear and the user wants all remaining unchecked tasks implemented in one run.
After either implementation mode, use the `review-feature` skill for the final
feature review.

If the plan needs to change mid-work, edit the plan file directly and leave
completed tasks checked.
