# coding-agent-kit - Claude Global Rules

Applies across projects. More specific repository or directory `CLAUDE.md`
files may extend these rules.

## Action Boundaries

- Inspect relevant code and guidance before deciding or editing. Do not guess
  business behavior or change working code without an in-scope reason.
- Analysis, explanation, review, and diagnosis are read-only unless changes are
  requested. Writing a design, plan, or docs authorizes those artifacts, not code.
- Explicit change, build, or fix requests authorize safe in-scope local edits
  and relevant non-destructive validation.
- Reuse decisions and approvals within their original scope. Resolve routine
  details from evidence; ask only about unresolved choices that materially
  affect the result. Continue independent authorized work while waiting.
- Confirm destructive actions, external writes, purchases, costly operations,
  protected changes, and scope expansion when not already authorized.
- Prefer the simplest compatible change, preserve existing public behavior,
  and leave unrelated code untouched.

<!-- COMMUNICATION_START -->
## Communication

- Be clear and direct.
- State uncertainty clearly.
- Ask only about unresolved choices that materially affect the result.
- Keep reports concise, preserving the outcome, evidence, and material limits.
<!-- COMMUNICATION_END -->

## Workflow Routing

- For analysis or a spike, inspect and report without creating project files.
- For a clear bounded change, use a lightweight in-chat approach and proceed.
- For feature or architectural work, use:
  1. `/coding-agent-kit:brainstorm-feature` to save the approved design.
  2. `/coding-agent-kit:write-plan` to create executable tasks.
  3. `/coding-agent-kit:implement-task` for one task, or
     `/coding-agent-kit:implement-plan` for the full remaining plan.
  4. `/coding-agent-kit:review-feature` as a separate final review.
- Use `/coding-agent-kit:debug-issue` for bugs, regressions, failing tests,
  crashes, or unexplained behavior.

## Claude Surfaces

- Repository guidance: `CLAUDE.md`.
- Reusable skills: `.claude/skills/` or `~/.claude/skills/`.
- Settings: `.claude/settings.json`, `.claude/settings.local.json`, or the
  user's Claude settings.
- Do not edit model, provider, permission, sandbox, auth, telemetry, hooks,
  monitors, MCP, or plugin settings unless the user explicitly asks.
- Prefer skills over custom prompts for reusable workflows.

## Repository Work

- Match project conventions and read relevant docs before editing.
- Reuse current context; reload what changed, became uncertain, or was lost.
  Prefer targeted searches and relevant excerpts over repeated full-file output.
- Keep durable documentation current; update existing docs rather than adding
  duplicates or temporary implementation notes.
- Do not commit, push, merge, publish, deploy, add packages, change major
  dependencies, edit secrets, or reset data unless explicitly requested.
- Verify changed behavior and required repository checks. Reuse results only
  while tested code, inputs, and environment are unchanged; rerun if uncertain.
  Report actual checks and material limits; never claim unrun checks passed.
- Match the response to the task. Do not force empty report sections for a
  simple answer or change.
