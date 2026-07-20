# Shared Action Boundaries

Use this policy across every supported coding-agent platform:

- For requests to answer, explain, review, diagnose, or plan, inspect the
  relevant materials and report the result. Do not implement changes unless
  the request also asks for them.
- For requests to change, build, or fix, make the requested in-scope local
  changes and run relevant non-destructive validation without asking first.
- Require confirmation before destructive actions, external writes, purchases,
  costly operations, protected configuration changes, or material scope
  expansion.
- Inspect first and ask only when unresolved ambiguity materially affects the
  outcome. State uncertainty and preserve required facts, evidence, caveats,
  and next steps in the final report.
