---
name: coding-agent-implement-task
description: >
  Use to implement exactly one task from an approved plan. Read the design and
  plan, complete the next requested task, gather fresh verification evidence,
  mark it done, and stop at a review checkpoint.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.4.0 -->

## Process

1. Select the specified plan and task, or the first unchecked task in the most
   relevant recent `docs/plans/*-plan.md`.
2. Read the whole plan and its referenced design before editing. For an older
   plan without a design pointer, locate the matching design; stop if it cannot
   be identified reliably.
3. Confirm the task has concrete **What**, **How**, and **Verify** sections and
   that current repository evidence still supports its assumptions.
4. Implement every in-scope subpart while preserving global constraints and
   neighboring task interfaces.
5. Resolve non-material details from repository evidence. If a ruling affects
   later tasks, append it under `## Implementation Notes` in the plan.
6. Run the task's verification against the current worktree. Fix in-scope
   failures and rerun it; do not claim success from earlier evidence.
7. Change only this task's `- [ ] Status` to `- [x] Status`, then report the
   result, files changed, verification, and any material limitation.

Stop for a material scope change, unresolved product decision, protected
configuration change, destructive or external action, or a blocker that cannot
be solved within the task. Do not start the next task automatically.
