#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = resolve(fileURLToPath(new URL(".", import.meta.url)))
const scenarioId = valueFor("--scenario")
const workspace = valueFor("--workspace")
const commandJson = valueFor("--command-json")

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

const command = JSON.parse(commandJson)
if (!Array.isArray(command) || command.length === 0 || command.some(value => typeof value !== "string")) {
  fail("--command-json must be a non-empty JSON array of strings.")
}

const scenario = JSON.parse(readFileSync(scenarioPath, "utf8"))
console.log(`Scenario: ${scenario.title}`)
console.log(`Setup: ${scenario.setup}`)
console.log(`Workspace: ${resolve(workspace)}\n`)

const result = spawnSync(command[0], command.slice(1), {
  cwd: resolve(workspace),
  encoding: "utf8",
  input: `${scenario.prompt}\n`,
  stdio: ["pipe", "pipe", "pipe"],
})

if (result.stdout) process.stdout.write(result.stdout)
if (result.stderr) process.stderr.write(result.stderr)

console.log("\nManual rubric:")
for (const item of scenario.rubric) {
  console.log(`- [${item.points}] ${item.criterion}: ${item.evidence}`)
}
console.log(`Maximum score: ${scenario.maxScore}`)
process.exitCode = result.status ?? 1

function valueFor(flag) {
  const index = process.argv.indexOf(flag)
  return index === -1 ? undefined : process.argv[index + 1]
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
