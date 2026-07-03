---
description: Turn an approved design doc into a concrete implementation plan
agent: plan
---

<!-- CODING_AGENT_KIT_MANAGED version=1.2.2 -->

Use the `coding-agent-write-plan` skill to create an implementation plan.

Requirements:
- If no approved `docs/plans/*-design.md` exists for a non-trivial feature,
  use `coding-agent-brainstorm-feature` first
- A clear spec can shorten brainstorming, but it does not replace the design doc
- Map out files and their responsibilities before defining tasks
- Every task must include real code — no placeholders, no "TBD", no "similar to Task N"
- Self-review the plan against the design doc before presenting it
- Save the plan to docs/plans/
