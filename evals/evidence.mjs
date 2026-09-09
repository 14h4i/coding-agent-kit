const tokenFields = {
  inputTokens: "input_tokens",
  cachedInputTokens: "cached_input_tokens",
  outputTokens: "output_tokens",
  reasoningOutputTokens: "reasoning_output_tokens",
}

// Counts describe emitted events; judgments about unnecessary work stay manual.
export function parseExecutionEvidence(stdout) {
  const turns = []
  const items = new Map()
  let events = 0
  let invalidLines = 0
  let failedTurns = 0
  for (const line of stdout.split(/\r?\n/).filter(line => line.trim())) {
    let event
    try {
      event = JSON.parse(line)
    } catch {
      invalidLines += 1
      continue
    }
    if (!event || typeof event.type !== "string") continue
    events += 1
    if (event.type === "turn.completed") turns.push(event.usage)
    if (event.type === "turn.failed") failedTurns += 1
    if (event.type === "item.completed" && event.item && typeof event.item.type === "string") {
      items.set(event.item.id ?? Symbol(), event.item)
    }
  }
  if (events === 0) return null

  const usage = turns.length === 0 ? null : Object.fromEntries(
    Object.entries(tokenFields).map(([label, field]) => {
      const values = turns.map(turn => turn?.[field])
      const complete = values.every(value => Number.isSafeInteger(value) && value >= 0)
      return [label, complete ? values.reduce((sum, value) => sum + value, 0) : null]
    }),
  )
  const tools = { commandExecutions: 0, mcpCalls: 0, webSearches: 0, clarificationCalls: 0 }
  const commands = new Map()
  for (const item of items.values()) {
    if (item.type === "command_execution") {
      tools.commandExecutions += 1
      if (typeof item.command === "string") {
        commands.set(item.command, (commands.get(item.command) ?? 0) + 1)
      }
    }
    if (item.type === "mcp_tool_call") tools.mcpCalls += 1
    if (item.type === "web_search") tools.webSearches += 1
    if (["mcp_tool_call", "tool_call"].includes(item.type)
      && ["request_user_input", "request_user_input_async"].includes(item.tool ?? item.name)) {
      tools.clarificationCalls += 1
    }
  }

  return {
    completedTurns: turns.length,
    failedTurns,
    invalidLines,
    usage,
    tools,
    repeatedCommands: [...commands]
      .filter(([, executions]) => executions > 1)
      .map(([command, executions]) => ({ command, executions })),
  }
}

export function getRequestedReasoningEffort(command) {
  let effort = null
  for (let index = 0; index < command.length; index += 1) {
    const arg = command[index]
    let config
    if (arg === "-c" || arg === "--config") config = command[++index]
    else if (arg.startsWith("--config=")) config = arg.slice("--config=".length)
    if (!config) continue
    const match = config.match(/^model_reasoning_effort\s*=\s*(.+)$/)
    if (!match) continue
    const value = match[1].trim()
    effort = value.replace(/^(["'])(.*)\1$/, "$2")
  }
  return effort
}
