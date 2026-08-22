---
name: coding-agent-review-feature
description: >
  Use after a feature plan is implemented to review current code against the
  approved design, identify real regressions or gaps, and produce a focused
  manual test checklist.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.4.0 -->

## Prerequisites

Require the matching `*-design.md` and `*-plan.md`. Do not reconstruct missing
artifacts from memory. If plan tasks remain unchecked, state that and confirm
whether to review the partial implementation.

## Review

1. Read the design, plan, implementation notes, relevant code, tests, and
   current diff.
2. Trace every success criterion and design requirement to implementation and
   current evidence. Mark each criterion `Met`, `Partial`, or `Missing`.
   Equivalent in-scope decisions are not defects.
3. Assess whether tests verify observable behavior, relevant failure paths, and
   plausible regressions. Report material gaps, but do not demand artificial
   tests when useful automation is not practical.
4. Check behavior, errors, repeated actions, boundaries, compatibility, and
   regressions that are plausible for this change. Ignore unrelated style
   preferences and purely theoretical concerns.
5. Run or inspect the narrow checks needed to support findings. Never present
   stale or unrun validation as evidence.

## Output

Lead with findings ordered by severity. Include precise file references,
impact, evidence, and a concrete correction. Use this structure:

```md
# Review: <feature>

## Findings
- [P1] <title> - `<file>:<line>`
  <impact, evidence, and concrete correction>

<Or "No findings.">

## Decision
<Ready | Changes required | Blocked>

## Success Criteria
| Criterion | Status | Evidence |
|---|---|---|
| <criterion> | Met / Partial / Missing | <file, test, or command> |

## Test Quality
<Coverage quality and material gaps, or "No material gaps.">

## Verification
- `<command>` - <result>

## Manual Checklist
- [ ] <happy path>
- [ ] <failure path>
- [ ] <relevant edge case>
- [ ] <regression check>

## Residual Risk
<Remaining risk or "None identified.">
```

Add an **Open Questions** section after Findings only when unresolved questions
materially affect the decision. Omit other empty optional sections, do not
repeat findings as recommended actions, and shorten the report for small
features while preserving Findings, Decision, and evidence.

If there are no findings, say so clearly and identify any remaining test gap or
residual risk. Keep the review read-only: do not edit the plan or implementation.
Only when the user explicitly asks to close or record a resolved or accepted
review, append a concise review status to the plan without rewriting the design.
