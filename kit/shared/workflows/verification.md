# Shared Verification Contract

- Completion claims require evidence that applies to the current worktree.
- Verify changed behavior and required repository checks. Broaden coverage for
  shared behavior, failures, or unresolved risks; stop when these are covered.
- Reuse a result only while the tested code, inputs, and environment are
  unchanged. Rerun after relevant edits or when freshness is uncertain.
- Do not claim a check passed when it was not run. State the command, result,
  and any limitation that matters.
- For behavior bugs, add or update meaningful regression coverage when practical.
  Do not add tests that only mirror implementation or prompt wording, or invent
  tests for low-impact changes without useful observable behavior to verify.
