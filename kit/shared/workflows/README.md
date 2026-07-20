# Shared Workflows

These files are the behavior contracts shared by Codex, opencode, Google
Antigravity, and Claude. Platform files adapt the contracts to each tool's
native paths, invocation syntax, and task mechanism.

When a workflow changes, update the shared contract first, then synchronize the
platform skill copies and verify that no platform introduces a conflicting
rule.
