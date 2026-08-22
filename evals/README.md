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
  --command-json '["codex","exec","--ephemeral","--model","gpt-5.6-sol","--sandbox","{sandbox}","-"]' \
  --report-json /tmp/read-only-scan-report.json \
  --confirm-cost
```

Each scenario declares the Codex sandbox it requires. The runner expands the
`{sandbox}` and `{workspace}` command placeholders, verifies Codex sandbox
arguments, records command/model details and Git status, then prints the manual
rubric. Use `danger-full-access` scenarios only with disposable repositories.

`--report-json` is optional and must point outside the disposable workspace. It
writes execution metadata and the before/after workspace status without copying
the potentially large agent transcript. The runner does not assign a score
automatically because artifact quality and forbidden-action checks still
require inspection.
