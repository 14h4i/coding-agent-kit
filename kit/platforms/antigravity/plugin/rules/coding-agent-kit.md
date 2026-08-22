# coding-agent-kit - Antigravity Rules

<!-- CODING_AGENT_KIT_MANAGED version=1.4.0 lang=en -->

Applies when the coding-agent-kit plugin is loaded. More specific workspace
rules in `.agents/rules/`, `GEMINI.md`, or `AGENTS.md` may extend these rules.

## Action Boundaries

- Inspect relevant code and guidance before deciding or editing. Do not guess
  business behavior or change working code without an in-scope reason.
- Answer, explanation, review, diagnosis, and planning requests are read-only
  unless the user also asks for a change.
- Explicit change, build, or fix requests authorize safe in-scope local edits
  and relevant non-destructive validation.
- Confirm destructive actions, external writes, purchases, costly operations,
  protected configuration changes, and material scope expansion.
- Prefer the simplest compatible change, preserve existing public behavior,
  and leave unrelated code untouched.

<!-- COMMUNICATION_START -->
## Communication

- Be clear and direct.
- State uncertainty clearly.
- When interpretations differ materially, list them and confirm.
- Preserve the conclusion, evidence, caveats, and next steps in final reports.
<!-- COMMUNICATION_END -->

## Workflow Routing

- For analysis or a spike, inspect and report without creating project files.
- For a clear bounded change, use a lightweight in-chat approach and proceed.
- For feature or architectural work, use the `brainstorm-feature`,
  `write-plan`, `implement-task` or `implement-plan`, and then separate
  `review-feature` skills.
- Use `debug-issue` for bugs, regressions, failing tests, crashes, or
  unexplained behavior.

## Antigravity Surfaces

- Repository guidance: `.agents/rules/`, `GEMINI.md`, or `AGENTS.md` according
  to the workspace convention.
- Reusable skills: `.agents/skills/`, `~/.gemini/config/skills/`, or the
  documented Antigravity CLI skill directory.
- Do not edit model, provider, permission, sandbox, auth, telemetry, hooks,
  sidecars, MCP, plugin, or settings configuration unless explicitly asked.
- Prefer skills over custom prompts for reusable workflows.

## Repository Work

- Match project conventions and read relevant docs before editing.
- Keep durable documentation current; update existing docs rather than adding
  duplicates or temporary implementation notes.
- Do not commit, push, merge, publish, deploy, add packages, change major
  dependencies, edit secrets, or reset data unless explicitly requested.
- Before completion, run fresh relevant checks from the current worktree. State
  what ran and any meaningful limitation; do not claim unrun checks passed.
- Match the response to the task. Do not force empty report sections for a
  simple answer or change.
