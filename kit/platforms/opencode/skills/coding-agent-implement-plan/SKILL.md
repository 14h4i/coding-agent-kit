---
name: coding-agent-implement-plan
description: >
  Use to execute all remaining unchecked tasks from an approved plan in
  docs/plans/, or when the user says "implement the plan", "finish the plan",
  "run all tasks", "continue end to end", or "/implement-plan". Implement
  tasks sequentially, verify each task, mark each task done, run final
  validation, and stop before the separate review step.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.3.0 -->

## Prerequisites

This skill expects a plan file in `docs/plans/*-plan.md` created by
`coding-agent-write-plan`, with tasks in the checkbox format:

```md
## Task N: <title>
- [ ] Status
```

Use this skill only when the user wants all remaining plan tasks implemented
without a review checkpoint after every task. For the safer default workflow,
use `coding-agent-implement-task` or `/implement` one task at a time.

If no plan exists and the request describes a goal rather than a specific
implementation plan, use `coding-agent-brainstorm-feature` and
`coding-agent-write-plan` first.

## Process

### Step 1 - Select the plan

- If the user specifies a plan file, use it.
- Otherwise, use the most recently modified file in `docs/plans/*-plan.md`.
- Read the whole plan before editing.
- Find every task with `- [ ] Status`, in order.
- If every task is checked, report that nothing remains and suggest `/review`.

Stop if any remaining task lacks concrete **What**, **How**, or **Verify**
sections.

### Step 2 - Check batch safety

Before editing, confirm the remaining tasks can be executed as written. Ask
only when unresolved drift or ambiguity materially changes the approved scope.
Stop before proceeding if any task requires:

- A scope change or redesign.
- Ambiguous product or business decisions.
- New dependencies, services, credentials, or secrets.
- Database resets, destructive migrations, deploys, CI/CD, Docker, auth,
  provider, model, sandbox, telemetry, or protected configuration changes.
- External systems or privileged actions not already approved in the plan.
- Repository state that has drifted from the plan's assumptions.

### Step 3 - Implement tasks sequentially

For each unchecked task, in plan order:

1. Re-check that the files and assumptions for that task still match the repo.
2. Track the current task with opencode's todo mechanism when available.
3. Follow the task's **How** section and complete all in-scope subparts.
4. Run the task's **Verify** step.
5. If verification fails, fix only within that task's scope and rerun it.
6. Change `- [ ] Status` to `- [x] Status` only after verification passes.

Do not start a later task until the current task is verified and marked done.
If a failure cannot be fixed within the current task's scope, stop, leave that
task unchecked, and report what remains.

### Step 4 - Final validation

After all remaining tasks are checked, run the relevant broader validation for
the repository, such as lint, typecheck, tests, build, or the command specified
by project docs.

If final validation fails, fix it only when the fix is inside the approved
plan's scope. Otherwise, stop and report the gap.

### Step 5 - Report and stop

Report using the AGENTS.md Response Format:

- Tasks completed.
- Files changed.
- Verification commands and results.
- Remaining tasks or blockers, if any.
- A reminder to run `/review` for the final feature review.

Do not run `coding-agent-review-feature` or `/review` automatically.

## Notes

- This is an accelerated implementation mode.
- The plan file is the source of truth.
- Do not redesign the feature while implementing the plan.
