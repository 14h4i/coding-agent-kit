---
name: brainstorm-feature
description: >
  Use for non-trivial feature or behavior work in Antigravity, especially
  when several approaches are plausible or the change crosses boundaries.
  Classify the work, explore intent, and save an approved design before a plan.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.4.1 -->

## Route the Request

Choose the smallest reliable workflow:

- **Analysis or spike:** inspect and answer without creating project files.
- **Bounded change:** for a clear change in a well-understood flow, state a
  lightweight in-chat approach and continue with the normal workflow.
- **Feature or architectural change:** use the design process below.

An explicit request to use this skill means the user wants the design process.

## Design Process

1. Read relevant code, project guidance, README, and existing docs. Do not ask
   questions the repository can answer.
2. Ask only questions whose answers materially affect behavior, scope, or the
   chosen approach.
3. Compare 2-3 viable approaches with concise tradeoffs. Recommend the option
   that best fits the existing system.
4. Present a design with:
   - Goal and observable success criteria.
   - Constraints and compatibility requirements.
   - Chosen approach and material alternatives.
   - Affected areas and responsibilities.
   - Behavior, data, and error flow when relevant.
   - Testing approach and out-of-scope work.
5. Wait for approval. A clear request may make the design short, but does not
   skip the design artifact for feature work.
6. After approval, save the complete design to
   `docs/plans/YYYY-MM-DD-<feature-name>-design.md` and verify it exists.

Do not start code or hand off to planning before the approved design has been
saved. If the user says to continue or write the plan, save it first, then use
the `write-plan` skill from this plugin.
