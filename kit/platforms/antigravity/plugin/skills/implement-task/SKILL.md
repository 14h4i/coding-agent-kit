---
name: implement-task
description: >
  Use to implement exactly one task from an approved plan. Read the design and
  plan, complete the next requested task, gather fresh verification evidence,
  mark it done, and stop at a review checkpoint.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Process

1. Select the specified plan and task, or the first unchecked task in the most
   relevant recent `docs/plans/*-plan.md`.
2. Establish the whole plan and referenced design before editing. Reuse full
   current contents already in context; reload changes or lost context. For a
   plan without a design pointer, locate the matching design; stop if uncertain.
3. Confirm the task has concrete **What**, **How**, and **Verify** sections and
   that current repository evidence still supports its assumptions.
4. Implement every in-scope subpart while preserving global constraints and
   neighboring task interfaces.
5. Resolve non-material details from repository evidence. If a ruling affects
   later tasks, append it under `## Implementation Notes` in the plan.
6. Verify the task's changed behavior and required checks. Fix in-scope failures
   and rerun affected checks. Reuse a result only while tested code, inputs, and
   environment are unchanged; rerun when uncertain. Avoid redundant broad checks.
7. Change only this task's `- [ ] Status` to `- [x] Status`, then report the
   result, files changed, verification, and any material limitation.

Stop for unresolved material decisions, actions outside existing approval, or
a blocker that cannot be solved within the task. Do not start the next task
automatically. When no unchecked tasks remain, recommend
the `review-feature` skill from this plugin in a new session, so the review starts without the
implementation context.
