# Workflow Evals

These opt-in scenarios test observable workflow behavior. They are not part of
`npm test` and are excluded from the published package because running an agent
may use paid model capacity and may modify its workspace.

Use a disposable repository that satisfies the scenario's `setup` field. Run
one scenario with an explicit command and cost confirmation:

```bash
node evals/run.mjs \
  --scenario read-only-scan \
  --workspace /tmp/disposable-project \
  --command-json '["codex","exec","-"]' \
  --confirm-cost
```

The runner sends the scenario prompt on stdin, prints the agent output, then
prints the manual rubric. Inspect the workspace diff as part of scoring. It
does not assign a score automatically because artifact and forbidden-action
checks depend on the selected agent and fixture repository.
