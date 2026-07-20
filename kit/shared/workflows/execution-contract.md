# Shared Execution Contract

Implementation workflows follow the same contract on every platform:

1. Read the relevant plan and current repository state before editing.
2. Complete all requested in-scope work for the current task before reporting
   completion.
3. Track the current task and remaining work using the platform's native task
   mechanism when available.
4. Run the task's verification and fix in-scope failures before marking it
   done.
5. Report what changed, what was verified, what remains, and any material
   limitation.

`implement-task` handles exactly one unchecked task and stops at a review
checkpoint. `implement-plan` handles all remaining unchecked tasks in order,
then stops before the separate feature review.
