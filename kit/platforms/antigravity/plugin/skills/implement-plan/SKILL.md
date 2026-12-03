---
name: implement-plan
description: >
  Use when the user wants every remaining task in an approved plan completed.
  Implement tasks in dependency order, verify and mark each one, run final
  validation, and stop before the separate feature review.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Prerequisite

Use this accelerated workflow only when the user requests the full remaining
plan. Use the `implement-task` skill from this plugin when review checkpoints matter.

## Process

1. Select the specified plan or the most relevant recent plan, then read the
   entire plan and referenced design unless their full current contents are
   retained in context. Reload changed or missing material. For an older plan
   without a design pointer, locate the matching design; stop if uncertain.
2. Find all unchecked tasks. Confirm each has concrete **What**, **How**, and
   **Verify** sections and that repository state has not materially invalidated
   the approved approach.
3. Implement tasks in dependency order. For each task:
   - Complete every in-scope subpart and preserve global constraints and
     cross-task interfaces.
   - Resolve non-material details from repository evidence. Record a ruling
     under `## Implementation Notes` when it affects later tasks.
   - Verify changed behavior, fix in-scope failures, and only then mark the task
     checked. Reuse results only while tested code, inputs, and environment are
     unchanged; rerun if uncertain.
   - Continue to the next task within the approved scope without asking again.
4. Use native parallel execution only for clearly independent work when the
   active platform exposes a safe mechanism; otherwise remain sequential.
5. Complete required repository checks and broader checks justified by shared
   changes or unresolved risks. Avoid repeating checks whose evidence still
   applies. Report outcomes and verification without replaying each task.

Stop for unresolved material decisions, actions outside existing approval, or
a true blocker. Continue independent authorized work while awaiting a decision.
Do not run the `review-feature` skill from this plugin automatically; recommend it as the next
separate step in a new session, so the review starts without the implementation
context.
