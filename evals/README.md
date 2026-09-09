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
  --command-json '["codex","exec","--ephemeral","--json","--model","gpt-6-astra","-c","model_reasoning_effort=low","--sandbox","{sandbox}","-"]' \
  --variant candidate \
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

## Comparing Workflow Changes

Run baseline and candidate on fresh copies of the same fixture using the same
model, explicit reasoning effort, CLI version, permissions, and tools. Load the
intended kit guidance and skill version for each run; a different Git checkout
does not replace globally installed skills. Isolate personal guidance and plugin
copies, or disclose them as confounders. `--variant` is just a report label, not
a mechanism to select or install a kit version. The prompt hash identifies the
scenario request, not all runtime instructions.

With `codex exec --json`, `execution.evidence` records completed-turn usage,
completed command/MCP/search counts, structured clarification calls, and exact
repeated-command candidates. Missing metrics are `null`, not zero. Counts cover
recognized emitted events only; questions in prose, shell commands nested inside
another tool, and child-agent usage need separate inspection. Use single-agent
runs for this comparison. The parser does not infer whether a question or check
was unnecessary. Repeating a check after a relevant edit or failure is valid.

Cached input is part of input tokens and reasoning output is part of output
tokens: do not add these subsets to the totals again. Failed, truncated, or
malformed streams can provide incomplete measurements. Requested effort is
recorded only from explicit `-c`/`--config` arguments; it is not proof of the
effective runtime setting. Verify that setting in runtime evidence as well.

Inspect artifacts and score the manual rubric before comparing token counts.
Compare all required turns and retries to a correct result; an early stop is not
a saving. Report input, cached input, output, available reasoning usage, duration,
and tool activity separately. Repeat representative cases before claiming a
trend; one small sample does not establish a universal saving or plan allowance.
This comparison changes workflow prompts, not the model or reasoning policy.

Start with `bounded-change-vi`, `approved-plan-write`, and `focused-review` for
routine decisions, document authorization, and proportional output. Keep
`full-plan`, `read-only-scan`, and the protected-action scenarios as boundary
checks. Reports remain local and are not included in the npm package.
