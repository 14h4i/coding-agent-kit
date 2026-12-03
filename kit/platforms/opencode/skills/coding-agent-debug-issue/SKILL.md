---
name: coding-agent-debug-issue
description: >
  Use when diagnosing a bug, failing test, regression, crash, or unexpected
  behavior in OpenCode. Gather evidence, isolate the root cause, and
  test a focused hypothesis. Repair only when the user asks for a fix.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Choose a Mode

- **Diagnose** is the default for investigation, explanation, or root-cause
  requests that do not also ask for a change. Complete steps 1-3, report the
  evidence and recommended repair, and do not modify project files.
- **Repair** applies only when the user explicitly asks to fix, repair, or change
  the behavior. Complete all four steps.

Invoking this skill alone does not authorize edits. Follow the request's action
boundary when choosing the mode.

## Process

### 1. Reproduce and Gather Evidence

- Use the report, relevant code, recent changes, logs, and existing tests.
  Reuse current evidence; fetch only missing or changed context.
- Reproduce with the smallest reliable command or input when possible.
- Record actual versus expected behavior. Do not edit code before there is
  enough evidence to name a plausible failure boundary.

### 2. Isolate the Root Cause

- Trace data and control flow from the symptom toward the responsible layer.
- Distinguish the root cause from downstream symptoms and unrelated warnings.
- Form one falsifiable hypothesis and identify the evidence that would confirm
  or reject it.

### 3. Test the Hypothesis

- Use focused inspection, instrumentation, or an existing test to challenge
  the hypothesis.
- If disproved, update the hypothesis from evidence; do not stack speculative
  fixes.

### 4. Repair and Verify

- Run this step only in Repair mode.
- Make the smallest fix at the responsible boundary while preserving existing
  behavior outside the bug.
- Add or update regression coverage for behavior bugs when practical. Do not
  invent artificial tests for docs-only, config-only, or externally untestable
  failures.
- Run the focused reproduction after the fix and complete required checks.
  Broaden for shared behavior or unresolved risks. Reuse results only while
  tested code, inputs, and environment are unchanged; rerun if uncertain.

In Diagnose mode, report the root cause, evidence, recommended repair, and the
verification needed after a fix. In Repair mode, report the root cause, evidence,
repair, verification, and residual risk. If the issue cannot be reproduced or
requires a material scope/protected change, stop with the evidence gathered and
the next discriminating step.
