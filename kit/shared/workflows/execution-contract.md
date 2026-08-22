# Shared Execution Contract

Implementation workflows follow the same contract on every platform:

1. Read the design, plan, relevant code, and current repository state before
   editing.
2. Preserve the plan's global constraints and cross-task interfaces.
3. Resolve non-material implementation details from repository evidence. When
   a ruling affects later tasks, record it under `Implementation Notes` in the
   plan.
4. Complete all in-scope work, run fresh verification, and fix in-scope
   failures before marking a task done.
5. Stop for material scope changes, product decisions, protected changes,
   destructive or external actions, or a true blocker.
6. Report the result and evidence without empty boilerplate sections.

`implement-task` handles exactly one unchecked task and stops at a review
checkpoint. `implement-plan` handles all remaining unchecked tasks in order,
then stops before the separate feature review.
