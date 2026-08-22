import assert from "node:assert/strict"
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import { spawnSync } from "node:child_process"
import { test, afterEach } from "node:test"
import { fileURLToPath } from "node:url"

const repo = resolve(fileURLToPath(new URL("..", import.meta.url)))
const cli = join(repo, "dist", "cli.js")
const packageVersion = JSON.parse(readFileSync(join(repo, "package.json"), "utf-8")).version
const tempHomes = []

function createHome({ codexPluginInstalled = true } = {}) {
  const home = mkdtempSync(join(tmpdir(), "coding-agent-kit-test-"))
  tempHomes.push(home)
  const bin = join(home, "bin")
  mkdirSync(bin)
  writeFileSync(join(bin, "codex"), `#!/bin/sh
if [ "$1" = "--version" ]; then echo "codex-test"; exit 0; fi
if [ "$1" = "plugin" ] && [ "$2" = "list" ]; then
  printf '%s\n' '${codexPluginInstalled
    ? `{"installed":[{"pluginId":"coding-agent-kit@personal","version":"${packageVersion}","enabled":true}]}`
    : "{\"installed\":[]}"}'
  exit 0
fi
exit 0
`)
  writeFileSync(join(bin, "claude"), `#!/bin/sh
if [ "$1" = "--version" ]; then echo "claude-test"; exit 0; fi
if [ "$1" = "plugin" ] && [ "$2" = "list" ]; then
  printf '%s\n' '[{"id":"coding-agent-kit@skills-dir","version":"${packageVersion}","enabled":true}]'
  exit 0
fi
exit 0
`)
  writeFileSync(join(bin, "opencode"), `#!/bin/sh
if [ "$1" = "--version" ]; then echo "opencode-test"; exit 0; fi
exit 0
`)
  for (const name of ["codex", "claude", "opencode"]) chmodSync(join(bin, name), 0o755)
  return { home, bin }
}

function run(homeContext, args, input = "y\n", extraEnv = {}) {
  const env = {
    ...process.env,
    HOME: homeContext.home,
    PATH: `${homeContext.bin}:${process.env.PATH}`,
    CODEX_HOME: join(homeContext.home, ".codex"),
    CLAUDE_CONFIG_DIR: join(homeContext.home, ".claude"),
    ...extraEnv,
  }
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: repo,
    env,
    input,
    encoding: "utf-8",
  })
}

afterEach(() => {
  while (tempHomes.length > 0) rmSync(tempHomes.pop(), { recursive: true, force: true })
})

test("Codex install preserves custom skills and prunes stale managed skills", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const skills = join(home.home, ".agents", "skills")
  const oldSkill = join(skills, "old-managed-skill")
  const customSkill = join(skills, "custom-skill")
  mkdirSync(oldSkill, { recursive: true })
  mkdirSync(customSkill, { recursive: true })
  writeFileSync(join(oldSkill, "SKILL.md"), "<!-- CODING_AGENT_KIT_MANAGED version=1.0.0 -->\n")
  mkdirSync(join(oldSkill, "agents"))
  writeFileSync(join(oldSkill, "agents", "openai.yaml"), "# CODING_AGENT_KIT_MANAGED version=1.0.0\n")
  writeFileSync(join(customSkill, "SKILL.md"), "---\nname: custom-skill\n---\nuser content\n")

  const updated = run(home, ["update", "--target", "codex", "--lang", "en"])
  assert.equal(updated.status, 0, updated.stderr)
  assert.equal(existsSync(oldSkill), false)
  assert.equal(existsSync(join(customSkill, "SKILL.md")), true)
  assert.equal(existsSync(join(home.home, "plugins", "coding-agent-kit", ".codex-plugin", "plugin.json")), true)
})

test("Codex plugin overwrite and uninstall are ownership guarded", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const plugin = join(home.home, "plugins", "coding-agent-kit")
  writeFileSync(join(plugin, ".codex-plugin", "plugin.json"), '{"name":"another-plugin"}\n')
  const updated = run(home, ["update", "--target", "codex", "--lang", "en"])
  assert.equal(updated.status, 0, updated.stderr)
  assert.match(readFileSync(join(plugin, ".codex-plugin", "plugin.json"), "utf-8"), /another-plugin/)

  const uninstalled = run(home, ["uninstall", "--target", "codex"], "y\n")
  assert.equal(uninstalled.status, 0, uninstalled.stderr)
  assert.equal(existsSync(plugin), true)
})

test("Codex status reports the override and plugin-record state", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)
  mkdirSync(join(home.home, ".codex"), { recursive: true })
  writeFileSync(join(home.home, ".codex", "AGENTS.override.md"), "User override\n")
  const result = run(home, ["status", "--target", "codex"])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Codex plugin record.*installed/)
  assert.match(result.stdout, /AGENTS\.override\.md.*shadows/)
  assert.match(result.stdout, /current with 1 warning\(s\)/)
  assert.doesNotMatch(result.stdout, /fully installed and up to date/)
})

test("Codex direct skills remain a complete installation without a plugin record", () => {
  const home = createHome({ codexPluginInstalled: false })
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const result = run(home, ["status", "--target", "codex"])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Codex plugin record.*not installed; direct skills remain active/)
  assert.match(result.stdout, /skill delivery.*intentional copies/)
  assert.match(result.stdout, /fully installed and up to date/)
})

test("Codex dry-run reports changes without writing files", () => {
  const home = createHome()
  const result = run(home, ["install", "--target", "codex", "--lang", "en", "--dry-run"])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Dry run complete/)
  assert.equal(existsSync(join(home.home, ".codex", "AGENTS.md")), false)
  assert.equal(existsSync(join(home.home, ".agents", "skills")), false)
  assert.equal(existsSync(join(home.home, "plugins", "coding-agent-kit")), false)
})

test("Codex status detects an older managed skill version", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const skill = join(home.home, ".agents", "skills", "coding-agent-write-plan", "SKILL.md")
  const content = readFileSync(skill, "utf-8").replace(
    `CODING_AGENT_KIT_MANAGED version=${packageVersion}`,
    "CODING_AGENT_KIT_MANAGED version=1.0.0",
  )
  writeFileSync(skill, content)

  const status = run(home, ["status", "--target", "codex"])
  assert.equal(status.status, 0, status.stderr)
  assert.match(status.stdout, /skills\/coding-agent-write-plan.*installed v1\.0\.0.*update available/)
  assert.match(status.stdout, /item\(s\) stale/)
})

test("Codex status detects presentation metadata drift and update repairs it", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const skillName = "coding-agent-review-feature"
  const metadata = join(home.home, ".agents", "skills", skillName, "agents", "openai.yaml")
  const sourceMetadata = join(repo, "kit", "platforms", "codex", "plugin", "skills", skillName, "agents", "openai.yaml")
  writeFileSync(metadata, readFileSync(metadata, "utf-8").replace(
    "Review implementation against its design",
    "Stale presentation metadata",
  ))

  const registryUrl = `data:application/json,${encodeURIComponent(JSON.stringify({ version: packageVersion }))}`
  const stale = run(
    home,
    ["status", "--target", "codex", "--refresh"],
    "y\n",
    { CODING_AGENT_KIT_NPM_LATEST_URL: registryUrl },
  )
  assert.equal(stale.status, 0, stale.stderr)
  assert.match(stale.stdout, /skills\/coding-agent-review-feature.*presentation metadata differs/)
  assert.match(stale.stdout, /item\(s\) stale/)

  const updated = run(home, ["update", "--target", "codex", "--lang", "en"])
  assert.equal(updated.status, 0, updated.stderr)
  assert.equal(readFileSync(metadata, "utf-8"), readFileSync(sourceMetadata, "utf-8"))
})

test("Codex uninstall removes managed metadata and preserves custom skill files", () => {
  const home = createHome()
  const installed = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(installed.status, 0, installed.stderr)

  const skillDir = join(home.home, ".agents", "skills", "coding-agent-review-feature")
  const customFile = join(skillDir, "notes.txt")
  writeFileSync(customFile, "user notes\n")

  const uninstalled = run(home, ["uninstall", "--target", "codex"], "y\n")
  assert.equal(uninstalled.status, 0, uninstalled.stderr)
  assert.equal(existsSync(join(skillDir, "SKILL.md")), false)
  assert.equal(existsSync(join(skillDir, "agents", "openai.yaml")), false)
  assert.equal(readFileSync(customFile, "utf-8"), "user notes\n")
})

test("Antigravity install uses a schema-compatible manifest and managed rule version", () => {
  const home = createHome()
  const result = run(home, ["install", "--target", "antigravity", "--lang", "en"])
  assert.equal(result.status, 0, result.stderr)

  const plugin = join(home.home, ".gemini", "config", "plugins", "coding-agent-kit")
  const manifest = JSON.parse(readFileSync(join(plugin, "plugin.json"), "utf-8"))
  assert.deepEqual(Object.keys(manifest).sort(), ["description", "name"])
  assert.match(readFileSync(join(plugin, "rules", "coding-agent-kit.md"), "utf-8"), new RegExp(`version=${packageVersion}`))
})

test("Claude install reports the skills-directory runtime plugin", () => {
  const home = createHome()
  const result = run(home, ["install", "--target", "claude", "--lang", "en"])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, new RegExp(`Claude runtime plugin.*installed v${packageVersion}`))
  assert.equal(existsSync(join(home.home, ".claude", "skills", "coding-agent-kit", ".claude-plugin", "plugin.json")), true)
})

test("OpenCode install merges safe permissions without replacing user settings", () => {
  const home = createHome()
  const configDir = join(home.home, ".config", "opencode")
  mkdirSync(configDir, { recursive: true })
  writeFileSync(join(configDir, "opencode.json"), JSON.stringify({
    permission: { bash: { "*": "deny" } },
    customSetting: true,
  }, null, 2))

  const result = run(home, ["install", "--target", "opencode", "--lang", "en"])
  assert.equal(result.status, 0, result.stderr)
  const config = JSON.parse(readFileSync(join(configDir, "opencode.json"), "utf-8"))
  assert.equal(config.customSetting, true)
  assert.equal(config.permission.bash["*"], "deny")
  assert.equal(config.permission.skill["*"], "allow")
  assert.equal(config.permission.todowrite, "allow")
})

test("uninstall removes managed files for every target", () => {
  const cases = [
    ["codex", [".codex", "AGENTS.md"]],
    ["opencode", [".config", "opencode", "AGENTS.md"]],
    ["antigravity", [".gemini", "config", "plugins", "coding-agent-kit"]],
    ["claude", [".claude", "CLAUDE.md"]],
  ]

  for (const [target, relativePath] of cases) {
    const home = createHome()
    const installed = run(home, ["install", "--target", target, "--lang", "en"])
    assert.equal(installed.status, 0, `${target} install failed: ${installed.stderr}`)
    const removed = run(home, ["uninstall", "--target", target], "y\n")
    assert.equal(removed.status, 0, `${target} uninstall failed: ${removed.stderr}`)
    assert.equal(existsSync(join(home.home, ...relativePath)), false, `${target} managed path remains`)
    if (target === "codex") {
      assert.equal(
        existsSync(join(home.home, ".agents", "skills", "coding-agent-review-feature")),
        false,
        "Codex managed skill directory remains",
      )
    }
  }
})

test("OpenCode status warns when Codex and OpenCode skill copies diverge", () => {
  const home = createHome()
  const codex = run(home, ["install", "--target", "codex", "--lang", "en"])
  assert.equal(codex.status, 0, codex.stderr)
  const opencode = run(home, ["install", "--target", "opencode", "--lang", "en"])
  assert.equal(opencode.status, 0, opencode.stderr)
  const status = run(home, ["status", "--target", "opencode"])
  assert.equal(status.status, 0, status.stderr)
  assert.match(status.stdout, /duplicate source/)
  assert.match(status.stdout, /current with 1 warning\(s\)/)
  assert.doesNotMatch(status.stdout, /fully installed and up to date/)
})

test("shared workflow structure is consistent across platform prompts", () => {
  const globalGuidance = [
    "kit/platforms/codex/AGENTS.md",
    "kit/platforms/opencode/AGENTS.md",
    "kit/platforms/claude/CLAUDE.md",
    "kit/platforms/antigravity/plugin/rules/coding-agent-kit.md",
  ]

  for (const path of globalGuidance) {
    const content = readFileSync(join(repo, path), "utf-8")
    assert.equal((content.match(/## Action Boundaries/g) ?? []).length, 1, `${path} duplicates action boundaries`)
    assert.match(content, /## Workflow Routing/, `${path} lacks adaptive routing`)
    assert.doesNotMatch(content, /## (Simplicity|Scope Control|Implementation|Safety|Response Format)/)
  }

  const implementPlanSkills = [
    "kit/platforms/codex/plugin/skills/coding-agent-implement-plan/SKILL.md",
    "kit/platforms/opencode/skills/coding-agent-implement-plan/SKILL.md",
    "kit/platforms/claude/plugin/skills/implement-plan/SKILL.md",
    "kit/platforms/antigravity/plugin/skills/implement-plan/SKILL.md",
  ]

  for (const path of implementPlanSkills) {
    const content = readFileSync(join(repo, path), "utf-8")
    assert.match(content, /## Prerequisite/)
    assert.match(content, /## Process/)
    assert.match(content, /Implementation Notes/)
  }
})

test("status refresh bypasses a fresh npm cache and updates it", () => {
  const home = createHome()
  const cachePath = join(home.home, ".cache", "coding-agent-kit", "npm-latest.json")
  mkdirSync(join(cachePath, ".."), { recursive: true })
  writeFileSync(cachePath, JSON.stringify({ version: "0.0.1" }))

  const latest = "99.0.0"
  const registryUrl = `data:application/json,${encodeURIComponent(JSON.stringify({ version: latest }))}`
  const result = run(
    home,
    ["status", "--target", "codex", "--refresh"],
    "y\n",
    { CODING_AGENT_KIT_NPM_LATEST_URL: registryUrl },
  )

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, new RegExp(`Latest npm version: v${latest.replaceAll(".", "\\.")}`))
  assert.equal(JSON.parse(readFileSync(cachePath, "utf-8")).version, latest)
})

test("status uses fresh cache normally and labels offline fallback", () => {
  const home = createHome()
  const cacheDir = join(home.home, ".cache", "coding-agent-kit")
  const cachePath = join(cacheDir, "npm-latest.json")
  mkdirSync(cacheDir, { recursive: true })
  writeFileSync(cachePath, JSON.stringify({ version: packageVersion }))

  const offlineUrl = "http://127.0.0.1:9/coding-agent-kit/latest"
  const cached = run(
    home,
    ["status", "--target", "codex"],
    "y\n",
    { CODING_AGENT_KIT_NPM_LATEST_URL: offlineUrl },
  )
  assert.equal(cached.status, 0, cached.stderr)
  assert.doesNotMatch(cached.stdout, /registry unavailable/)

  const refreshed = run(
    home,
    ["status", "--target", "codex", "--refresh"],
    "y\n",
    { CODING_AGENT_KIT_NPM_LATEST_URL: offlineUrl },
  )
  assert.equal(refreshed.status, 0, refreshed.stderr)
  assert.match(refreshed.stdout, /cached; registry unavailable/)
})

test("status revalidates a fresh cache older than the local package", () => {
  const home = createHome()
  const cacheDir = join(home.home, ".cache", "coding-agent-kit")
  mkdirSync(cacheDir, { recursive: true })
  writeFileSync(join(cacheDir, "npm-latest.json"), JSON.stringify({ version: "0.0.1" }))

  const result = run(
    home,
    ["status", "--target", "codex"],
    "y\n",
    { CODING_AGENT_KIT_NPM_LATEST_URL: "http://127.0.0.1:9/coding-agent-kit/latest" },
  )
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /v0\.0\.1 \(local newer\).*cached; registry unavailable/)
})
