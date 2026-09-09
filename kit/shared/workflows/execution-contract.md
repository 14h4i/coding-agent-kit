# Shared Execution Contract

Implementation workflows follow the same contract on every platform:

1. Establish current design, plan, code, and repository context before editing.
   Reuse retained content; reload anything changed, uncertain, or lost.
2. Preserve the plan's global constraints and cross-task interfaces.
3. Resolve non-material implementation details from repository evidence. When
   a ruling affects later tasks, record it under `Implementation Notes` in the
   plan.
4. Complete all in-scope work, verify it, and fix in-scope failures before marking
   a task done. Reuse results only while tested code, inputs, and environment
   remain unchanged; rerun if uncertain. Complete required repository checks.
5. Stop for unresolved material decisions, actions outside existing approval,
   or a true blocker. Prior approval remains valid within its original scope.
6. Report the result and evidence without empty boilerplate sections.

`implement-task` handles exactly one unchecked task and stops at a review
checkpoint. `implement-plan` handles all remaining unchecked tasks in order,
then stops before the separate feature review.
