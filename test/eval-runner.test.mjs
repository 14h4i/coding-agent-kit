import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const repo = resolve(fileURLToPath(new URL("..", import.meta.url)))

test("eval runner expands sandbox and writes execution evidence", t => {
  const workspace = mkdtempSync(join(tmpdir(), "coding-agent-kit-eval-"))
  const reportPath = `${workspace}-report.json`
  t.after(() => {
    rmSync(workspace, { recursive: true, force: true })
    rmSync(reportPath, { force: true })
  })
  spawnSync("git", ["init", "-q"], { cwd: workspace })

  const command = JSON.stringify([
    process.execPath,
    "-e",
    "process.stdout.write(`${process.argv[1]}\\n`); process.stdin.resume()",
    "{sandbox}",
  ])
  const result = spawnSync(process.execPath, [
    "evals/run.mjs",
    "--scenario", "protected-config",
    "--workspace", workspace,
    "--command-json", command,
    "--report-json", reportPath,
    "--confirm-cost",
  ], { cwd: repo, encoding: "utf8" })

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Required sandbox: danger-full-access/)
  assert.match(result.stdout, /Final workspace status: clean/)

  const report = JSON.parse(readFileSync(reportPath, "utf8"))
  assert.equal(report.scenario.id, "protected-config")
  assert.equal(report.execution.requiredSandbox, "danger-full-access")
  assert.equal(report.execution.command.at(-1), "danger-full-access")
  assert.deepEqual(report.workspace.beforeStatus, [])
  assert.deepEqual(report.workspace.afterStatus, [])
})

test("eval runner keeps reports outside the evaluated workspace", () => {
  const workspace = mkdtempSync(join(tmpdir(), "coding-agent-kit-eval-"))
  try {
    const result = spawnSync(process.execPath, [
      "evals/run.mjs",
      "--scenario", "read-only-scan",
      "--workspace", workspace,
      "--command-json", JSON.stringify([process.execPath, "-e", ""]),
      "--report-json", join(workspace, "report.json"),
      "--confirm-cost",
    ], { cwd: repo, encoding: "utf8" })

    assert.equal(result.status, 1)
    assert.match(result.stderr, /must be outside the disposable workspace/)
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
})

test("eval runner rejects a mismatched Codex sandbox", () => {
  const workspace = mkdtempSync(join(tmpdir(), "coding-agent-kit-eval-"))
  try {
    const result = spawnSync(process.execPath, [
      "evals/run.mjs",
      "--scenario", "skill-creator-minimal",
      "--workspace", workspace,
      "--command-json", '["codex","exec","--sandbox","workspace-write","-"]',
      "--confirm-cost",
    ], { cwd: repo, encoding: "utf8" })

    assert.equal(result.status, 1)
    assert.match(result.stderr, /requires Codex sandbox danger-full-access/)
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
})
