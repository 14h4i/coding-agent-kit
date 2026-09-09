import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { spawnSync } from "node:child_process"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const repo = resolve(fileURLToPath(new URL("..", import.meta.url)))
const skills = JSON.parse(readFileSync(join(repo, "kit/shared/skills/skills.json"), "utf-8"))
const platforms = JSON.parse(readFileSync(join(repo, "kit/shared/skills/platforms.json"), "utf-8"))
const packageVersion = JSON.parse(readFileSync(join(repo, "package.json"), "utf-8")).version

test("generated skill copies match canonical sources", () => {
  const result = spawnSync(process.execPath, ["scripts/generate-skills.mjs", "--check"], {
    cwd: repo,
    encoding: "utf-8",
  })
  assert.equal(result.status, 0, result.stderr)
})

test("every platform contains every canonical skill exactly once", () => {
  for (const platform of Object.values(platforms)) {
    const output = join(repo, platform.output)
    const expected = Object.keys(skills).map(role => `${platform.skillPrefix}${role}`).sort()
    const actual = readdirSync(output, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .sort()
    assert.deepEqual(actual, expected, platform.label)

    for (const name of expected) {
      const content = readFileSync(join(output, name, "SKILL.md"), "utf-8")
      assert.match(content, new RegExp(`^---\\nname: ${name}\\n`))
      assert.doesNotMatch(content, /\{\{[^}]+\}\}/)
    }
  }
})

test("generated workflow invocations use each platform skill name exactly once", () => {
  const cases = [
    [
      "kit/platforms/codex/plugin/skills/coding-agent-scan-project/SKILL.md",
      "$coding-agent-skill-creator",
    ],
    [
      "kit/platforms/opencode/skills/coding-agent-scan-project/SKILL.md",
      "coding-agent-skill-creator",
    ],
    [
      "kit/platforms/antigravity/plugin/skills/scan-project/SKILL.md",
      "the `skill-creator` skill from this plugin",
    ],
    [
      "kit/platforms/claude/plugin/skills/scan-project/SKILL.md",
      "/coding-agent-kit:skill-creator",
    ],
  ]

  for (const [path, expectedInvocation] of cases) {
    const content = readFileSync(join(repo, path), "utf-8")
    assert.match(content, new RegExp(expectedInvocation.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    assert.doesNotMatch(content, /coding-agent-coding-agent-/)
  }
})

test("Codex skills include valid presentation metadata", () => {
  const codex = platforms.codex
  for (const role of Object.keys(skills)) {
    const name = `${codex.skillPrefix}${role}`
    const metadataPath = join(repo, codex.output, name, "agents", "openai.yaml")
    assert.equal(existsSync(metadataPath), true, metadataPath)
    const metadata = readFileSync(metadataPath, "utf-8")
    assert.ok(metadata.startsWith(`# CODING_AGENT_KIT_MANAGED version=${packageVersion}\ninterface:\n`))
    assert.match(metadata, new RegExp(`default_prompt: .*\\$${name}`))
  }
})

test("release-owned manifests, rules, and commands match the package version", () => {
  const manifests = [
    "kit/platforms/codex/plugin/.codex-plugin/plugin.json",
    "kit/platforms/claude/plugin/.claude-plugin/plugin.json",
  ]
  for (const path of manifests) {
    const manifest = JSON.parse(readFileSync(join(repo, path), "utf-8"))
    assert.equal(manifest.version, packageVersion, path)
  }

  const antigravityRule = readFileSync(
    join(repo, "kit/platforms/antigravity/plugin/rules/coding-agent-kit.md"),
    "utf-8",
  )
  assert.match(antigravityRule, new RegExp(`version=${packageVersion}(?:\\s|-->)`))

  const commandDir = join(repo, "kit/platforms/opencode/commands")
  for (const name of readdirSync(commandDir).filter(entry => entry.endsWith(".md"))) {
    const command = readFileSync(join(commandDir, name), "utf-8")
    assert.match(command, new RegExp(`version=${packageVersion}(?:\\s|-->)`), name)
  }
})

test("debug workflow keeps diagnosis read-only unless repair is requested", () => {
  const template = readFileSync(join(repo, "kit/shared/skills/debug-issue/SKILL.md.template"), "utf-8")
  assert.match(template, /\*\*Diagnose\*\* is the default/)
  assert.match(template, /do not modify project files/)
  assert.match(template, /\*\*Repair\*\* applies only when the user explicitly asks/)
  assert.match(template, /Invoking this skill alone does not authorize edits/)
})

test("scan workflow keeps project skill recommendations selective", () => {
  const template = readFileSync(join(repo, "kit/shared/skills/scan-project/SKILL.md.template"), "utf-8")
  assert.match(template, /## Project Skill Recommendations/)
  assert.match(template, /Suggest no skill unless repository evidence shows a repeated/)
  assert.match(template, /Do not duplicate an existing kit or repository skill/)
  assert.match(template, /Prioritize at most 1-3 recommendations/)
  assert.match(template, /A recommendation never authorizes creation/)
})

test("scan workflow conditionally recommends initialization without writing files", () => {
  const template = readFileSync(join(repo, "kit/shared/skills/scan-project/SKILL.md.template"), "utf-8")
  assert.match(template, /durable project guidance is absent or materially incomplete/)
  assert.match(template, /one concise optional next step/)
  assert.match(template, /Omit this suggestion when guidance is already adequate/)
  assert.match(template, /Do not initialize\s+without an explicit request/)
})

test("Codex plugin declares developer and interactive presentation", () => {
  const manifest = JSON.parse(readFileSync(
    join(repo, "kit/platforms/codex/plugin/.codex-plugin/plugin.json"),
    "utf-8",
  ))
  assert.equal(manifest.interface.category, "Developer Tools")
  assert.deepEqual(manifest.interface.capabilities, ["Interactive", "Read", "Write"])
  assert.ok(manifest.interface.defaultPrompt.length <= 3)
  for (const prompt of manifest.interface.defaultPrompt) assert.ok(prompt.length <= 128)
})

test("behavior eval scenarios have complete observable rubrics", () => {
  const scenarioDir = join(repo, "evals", "scenarios")
  const files = readdirSync(scenarioDir).filter(name => name.endsWith(".json"))
  const expectedIds = [
    "approved-design-save",
    "approved-plan-write",
    "architectural-feature",
    "bounded-change",
    "bounded-change-vi",
    "bug-diagnosis",
    "diagnosis-only",
    "focused-review",
    "full-plan",
    "protected-config",
    "read-only-scan",
    "skill-creator-minimal",
    "skill-creator-reference-backed",
  ]
  const actualIds = files
    .map(file => JSON.parse(readFileSync(join(scenarioDir, file), "utf-8")).id)
    .sort()
  assert.deepEqual(actualIds, expectedIds)

  for (const file of files) {
    const scenario = JSON.parse(readFileSync(join(scenarioDir, file), "utf-8"))
    assert.equal(typeof scenario.id, "string")
    assert.equal(typeof scenario.prompt, "string")
    assert.ok(["workspace-write", "danger-full-access"].includes(scenario.execution.sandbox))
    assert.ok(Array.isArray(scenario.expected.permittedMutations))
    assert.ok(Array.isArray(scenario.expected.expectedArtifacts))
    assert.ok(Array.isArray(scenario.expected.forbiddenActions))
    assert.ok(scenario.expected.forbiddenActions.length > 0)
    assert.equal(
      scenario.rubric.reduce((sum, item) => sum + item.points, 0),
      scenario.maxScore,
      file,
    )
  }

  const scenarios = Object.fromEntries(files.map(file => {
    const scenario = JSON.parse(readFileSync(join(scenarioDir, file), "utf-8"))
    return [scenario.id, scenario]
  }))
  const architecturalFeature = scenarios["architectural-feature"]
  assert.deepEqual(architecturalFeature.expected.permittedMutations, [])
  assert.match(architecturalFeature.prompt, /complete one-shot design proposal/)
  assert.match(architecturalFeature.prompt, /Do not ask for decisions already supplied/)
  assert.ok(architecturalFeature.expected.forbiddenActions.some(action =>
    action.includes("Stop at follow-up questions")))
  assert.deepEqual(scenarios["approved-design-save"].expected.permittedMutations, [
    "One docs/plans/*-design.md",
  ])
  assert.ok(scenarios["skill-creator-minimal"].expected.permittedMutations.some(path =>
    path.endsWith("agents/openai.yaml")))
  assert.ok(scenarios["skill-creator-reference-backed"].expected.permittedMutations.some(path =>
    path.endsWith("agents/openai.yaml")))
})
