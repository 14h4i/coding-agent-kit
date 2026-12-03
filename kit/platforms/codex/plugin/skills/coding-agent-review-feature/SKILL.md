---
name: coding-agent-review-feature
description: >
  Use after a feature plan is implemented to review current code against the
  approved design, identify real regressions or gaps, and produce a focused
  manual test checklist.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Prerequisites

Require the matching `*-design.md` and `*-plan.md`. Do not reconstruct missing
artifacts from memory. If plan tasks remain unchecked, state that and confirm
whether to review the partial implementation unless the user already requested
that scope.

## Review

1. Read the design, plan, implementation notes, relevant code, tests, and
   current diff. Reuse current retained content; reload changed or missing parts.
2. Trace every success criterion and design requirement to implementation and
   current evidence. Mark each criterion `Met`, `Partial`, or `Missing`.
   Equivalent in-scope decisions are not defects.
3. Assess whether tests verify observable behavior, relevant failure paths, and
   plausible regressions. Report material gaps, but do not demand artificial
   tests when useful automation is not practical.
4. Check behavior, errors, repeated actions, boundaries, compatibility, and
   regressions that are plausible for this change. Ignore unrelated style
   preferences and purely theoretical concerns.
5. Run or inspect checks needed to support findings. Reuse results only while
   tested code, inputs, and environment are unchanged; rerun if uncertain.
   Never present stale or unrun validation as evidence.

## Output

Lead with findings ordered by severity. Include precise file references,
impact, evidence, and a concrete correction. For a small review, use:

```md
**Findings:** <severity, file:line, impact, evidence, correction; or no findings>
**Decision:** <Ready | Changes required | Blocked>
**Verification:** <checks and results, or checks not run>
```

Include unmet criteria, material test gaps, unresolved questions, or residual
risk when present. For larger reviews, use sections and a success-criteria
table (`Criterion | Met/Partial/Missing | Evidence`) when useful for traceability.
Add a focused manual checklist only for relevant behavior needing manual checks.
Do not repeat findings as recommendations or print empty optional sections.

If there are no findings, say so clearly and identify any remaining test gap or
residual risk. Keep the review read-only: do not edit the plan or implementation.
Only when the user explicitly asks to close or record a resolved or accepted
review, append a concise review status to the plan without rewriting the design.
