# Shared Verification Contract

- Completion claims require fresh evidence from the current worktree.
- Use the narrowest relevant check during a task and the repository's broader
  validation before final completion.
- Do not claim a check passed when it was not run. State the command, result,
  and any limitation that matters.
- For behavior bugs, add or update regression coverage when practical. Do not
  invent artificial tests for documentation-only, configuration-only, or
  externally untestable failures.
