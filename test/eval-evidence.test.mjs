import assert from "node:assert/strict"
import { test } from "node:test"
import { getRequestedReasoningEffort, parseExecutionEvidence } from "../evals/evidence.mjs"

const jsonl = events => events.map(event => JSON.stringify(event)).join("\n")

test("eval usage sums turns without adding cached or reasoning subsets twice", () => {
  const evidence = parseExecutionEvidence(jsonl([
    { type: "turn.completed", usage: { input_tokens: 120, cached_input_tokens: 80, output_tokens: 40, reasoning_output_tokens: 30 } },
    { type: "turn.completed", usage: { input_tokens: 200, cached_input_tokens: 100, output_tokens: 60, reasoning_output_tokens: 50 } },
  ]))
  assert.equal(evidence.completedTurns, 2)
  assert.deepEqual(evidence.usage, {
    inputTokens: 320, cachedInputTokens: 180, outputTokens: 100, reasoningOutputTokens: 80,
  })
})

test("eval missing or invalid token measurements remain unknown", () => {
  const evidence = parseExecutionEvidence(jsonl([
    { type: "turn.completed", usage: { input_tokens: 10, cached_input_tokens: 0, output_tokens: 2 } },
    { type: "turn.completed", usage: { input_tokens: 15, cached_input_tokens: -1, output_tokens: "2" } },
  ]))
  assert.deepEqual(evidence.usage, {
    inputTokens: 25, cachedInputTokens: null, outputTokens: null, reasoningOutputTokens: null,
  })
  const missing = parseExecutionEvidence('{"type":"turn.completed"}')
  assert.ok(Object.values(missing.usage).every(value => value === null))
})

test("eval counts completed tool items once and exposes exact command repetition", () => {
  const command = { id: "cmd1", type: "command_execution", command: "npm test", exit_code: 0 }
  const evidence = parseExecutionEvidence(jsonl([
    { type: "item.started", item: command },
    { type: "item.updated", item: command },
    { type: "item.completed", item: command },
    { type: "item.completed", item: command },
    { type: "item.completed", item: { ...command, id: "cmd2", exit_code: 1 } },
    { type: "item.completed", item: { ...command, id: "cmd3", command: "npm test -- --runInBand" } },
    { type: "item.completed", item: { id: "mcp1", type: "mcp_tool_call", tool: "request_user_input" } },
    { type: "item.completed", item: { id: "tool1", type: "tool_call", name: "request_user_input_async" } },
    { type: "item.completed", item: { id: "web1", type: "web_search" } },
    { type: "item.completed", item: { id: "msg1", type: "agent_message", text: "Should I continue?" } },
  ]))
  assert.deepEqual(evidence.tools, { commandExecutions: 3, mcpCalls: 1, webSearches: 1, clarificationCalls: 2 })
  assert.deepEqual(evidence.repeatedCommands, [{ command: "npm test", executions: 2 }])
  assert.equal(evidence.usage, null)
})

test("plain output is not interpreted as zero usage and corrupt JSONL is visible", () => {
  assert.equal(parseExecutionEvidence("Analysis complete.\n"), null)
  assert.equal(parseExecutionEvidence(""), null)
  const evidence = parseExecutionEvidence('bad line\n{"type":"turn.failed"}\n{"type":')
  assert.equal(evidence.failedTurns, 1)
  assert.equal(evidence.invalidLines, 2)
  assert.equal(evidence.usage, null)
})

test("eval distinguishes explicit requested effort from inherited settings", () => {
  assert.equal(getRequestedReasoningEffort(["codex", "exec", "--model", "gpt-6-astra"]), null)
  assert.equal(getRequestedReasoningEffort(["codex", "-c", 'model_reasoning_effort="medium"']), "medium")
  assert.equal(getRequestedReasoningEffort(["codex", "--config=model_reasoning_effort='low'"]), "low")
  assert.equal(getRequestedReasoningEffort(["codex", "-c", "model_reasoning_effort=high", "--config", "model_reasoning_effort=low"]), "low")
  assert.equal(getRequestedReasoningEffort(["codex", "-c", 'model="gpt-6-astra"', "--config"]), null)
})
