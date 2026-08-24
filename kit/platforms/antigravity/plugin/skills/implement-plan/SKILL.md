---
name: implement-plan
description: >
  Use when the user wants every remaining task in an approved plan completed.
  Implement tasks in dependency order, verify and mark each one, run final
  validation, and stop before the separate feature review.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.4.2 -->

## Prerequisite

Use this accelerated workflow only when the user requests the full remaining
plan. Use the `implement-task` skill from this plugin when review checkpoints matter.

## Process

1. Select the specified plan or the most relevant recent plan, then read the
   entire plan and its referenced design. For an older plan without a design
   pointer, locate the matching design; stop if it cannot be identified.
2. Find all unchecked tasks. Confirm each has concrete **What**, **How**, and
   **Verify** sections and that repository state has not materially invalidated
   the approved approach.
3. Implement tasks in dependency order. For each task:
   - Complete every in-scope subpart and preserve global constraints and
     cross-task interfaces.
   - Resolve non-material details from repository evidence. Record a ruling
     under `## Implementation Notes` when it affects later tasks.
   - Run fresh task verification, fix in-scope failures, and only then mark the
     task checked.
4. Use native parallel execution only for clearly independent work when the
   active platform exposes a safe mechanism; otherwise remain sequential.
5. After all tasks are checked, run the repository's broader validation and
   report completed tasks, changed files, evidence, and limitations.

Stop for material scope changes, unresolved product decisions, protected
configuration changes, destructive or external actions, or a true blocker.
Do not run the `review-feature` skill from this plugin automatically; recommend it as the next
separate step.
