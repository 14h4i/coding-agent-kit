#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { basename, dirname, isAbsolute, relative, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { fileURLToPath } from "node:url"
import { getRequestedReasoningEffort, parseExecutionEvidence } from "./evidence.mjs"

const root = resolve(fileURLToPath(new URL(".", import.meta.url)))
const scenarioId = valueFor("--scenario")
const workspace = valueFor("--workspace")
const commandJson = valueFor("--command-json")
const reportJson = valueFor("--report-json")
const variant = valueFor("--variant") ?? null

if (!process.argv.includes("--confirm-cost")) {
  fail("Pass --confirm-cost to acknowledge that the selected agent may use paid capacity.")
}
if (!scenarioId || !workspace || !commandJson) {
  fail("Required: --scenario <id> --workspace <path> --command-json '<JSON array>' --confirm-cost")
}
if (!existsSync(workspace)) fail(`Workspace does not exist: ${workspace}`)

const scenarioPath = readdirSync(resolve(root, "scenarios"))
  .map(name => resolve(root, "scenarios", name))
  .find(path => JSON.parse(readFileSync(path, "utf8")).id === scenarioId)
if (!scenarioPath) fail(`Unknown scenario: ${scenarioId}`)

const scenario = JSON.parse(readFileSync(scenarioPath, "utf8"))
const rawCommand = parseCommand(commandJson)
if (!Array.isArray(rawCommand) || rawCommand.length === 0 || rawCommand.some(value => typeof value !== "string")) {
  fail("--command-json must be a non-empty JSON array of strings.")
}
const command = rawCommand.map(value => value
  .replaceAll("{sandbox}", scenario.execution.sandbox)
  .replaceAll("{workspace}", resolve(workspace)))
validateCodexSandbox(command, scenario.execution.sandbox)

const workspacePath = resolve(workspace)
const reportPath = reportJson ? resolve(reportJson) : null
if (reportPath && isWithin(workspacePath, reportPath)) {
  fail("--report-json must be outside the disposable workspace so it does not affect Git evidence.")
}
const commandVersion = getCommandVersion(command[0])
const model = getOption(command, "-m", "--model")
const requestedReasoningEffort = getRequestedReasoningEffort(command)
const beforeStatus = getGitStatus(workspacePath)
console.log(`Scenario: ${scenario.title}`)
console.log(`Setup: ${scenario.setup}`)
console.log(`Required sandbox: ${scenario.execution.sandbox}`)
console.log(`Workspace: ${workspacePath}`)
console.log(`Command: ${JSON.stringify(command)}`)
if (commandVersion) console.log(`Command version: ${commandVersion}`)
if (model) console.log(`Model: ${model}`)
if (requestedReasoningEffort) console.log(`Requested reasoning effort: ${requestedReasoningEffort}`)
if (variant) console.log(`Variant: ${variant}`)
printWorkspaceStatus("Initial workspace status", beforeStatus)
console.log("")

const startedAt = Date.now()
const result = spawnSync(command[0], command.slice(1), {
  cwd: workspacePath,
  encoding: "utf8",
  input: `${scenario.prompt}\n`,
  maxBuffer: 16 * 1024 * 1024,
  stdio: ["pipe", "pipe", "pipe"],
})
const durationMs = Date.now() - startedAt
const evidence = parseExecutionEvidence(result.stdout ?? "")

if (result.stdout) process.stdout.write(result.stdout)
if (result.stderr) process.stderr.write(result.stderr)
if (result.error) console.error(result.error.message)

const afterStatus = getGitStatus(workspacePath)
console.log("")
printWorkspaceStatus("Final workspace status", afterStatus)

console.log("\nManual rubric:")
for (const item of scenario.rubric) {
  console.log(`- [${item.points}] ${item.criterion}: ${item.evidence}`)
}
console.log(`Maximum score: ${scenario.maxScore}`)
if (evidence?.usage) console.log(`Token usage: ${JSON.stringify(evidence.usage)}`)

if (reportPath) {
  mkdirSync(dirname(reportPath), { recursive: true })
  writeFileSync(reportPath, `${JSON.stringify({
    scenario: {
      id: scenario.id,
      title: scenario.title,
      workflow: scenario.workflow,
      maxScore: scenario.maxScore,
      promptSha256: createHash("sha256").update(scenario.prompt).digest("hex"),
    },
    execution: {
      command,
      commandVersion,
      model,
      requestedReasoningEffort,
      variant,
      requiredSandbox: scenario.execution.sandbox,
      durationMs,
      exitCode: result.status,
      signal: result.signal,
      error: result.error?.message ?? null,
      stdoutBytes: Buffer.byteLength(result.stdout ?? ""),
      stderrBytes: Buffer.byteLength(result.stderr ?? ""),
      evidence,
    },
    workspace: {
      path: workspacePath,
      beforeStatus,
      afterStatus,
    },
    rubric: scenario.rubric,
  }, null, 2)}\n`)
  console.log(`Report: ${reportPath}`)
}

process.exitCode = result.status ?? 1

function parseCommand(value) {
  try {
    return JSON.parse(value)
  } catch {
    fail("--command-json must contain valid JSON.")
  }
}

function validateCodexSandbox(command, requiredSandbox) {
  if (basename(command[0]).replace(/\.exe$/i, "") !== "codex") return
  const actualSandbox = getOption(command, "-s", "--sandbox")
  if (!actualSandbox) {
    fail(`Codex eval command must set --sandbox ${requiredSandbox}; use {sandbox} in --command-json.`)
  }
  if (actualSandbox !== requiredSandbox) {
    fail(`Scenario requires Codex sandbox ${requiredSandbox}, received ${actualSandbox}.`)
  }
}

function isWithin(parent, child) {
  const path = relative(parent, child)
  return path === "" || (!path.startsWith("..") && !isAbsolute(path))
}

function getOption(command, shortFlag, longFlag) {
  for (let index = 0; index < command.length; index += 1) {
    if (command[index] === shortFlag || command[index] === longFlag) return command[index + 1] ?? null
    if (command[index].startsWith(`${longFlag}=`)) return command[index].slice(longFlag.length + 1)
  }
  return null
}

function getCommandVersion(command) {
  const result = spawnSync(command, ["--version"], { encoding: "utf8" })
  if (result.status !== 0) return null
  return result.stdout.trim().split("\n")[0] || null
}

function getGitStatus(workspacePath) {
  const result = spawnSync("git", ["status", "--short"], {
    cwd: workspacePath,
    encoding: "utf8",
  })
  return result.status === 0 ? result.stdout.trimEnd().split("\n").filter(Boolean) : null
}

function printWorkspaceStatus(label, status) {
  if (status === null) {
    console.log(`${label}: unavailable (not a Git worktree)`)
  } else if (status.length === 0) {
    console.log(`${label}: clean`)
  } else {
    console.log(`${label}:`)
    for (const line of status) console.log(`  ${line}`)
  }
}

function valueFor(flag) {
  const index = process.argv.indexOf(flag)
  return index === -1 ? undefined : process.argv[index + 1]
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
