#!/usr/bin/env node

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const repo = resolve(fileURLToPath(new URL("..", import.meta.url)))
const canonicalRoot = join(repo, "kit", "shared", "skills")
const packageVersion = readJson(join(repo, "package.json")).version
const platforms = readJson(join(canonicalRoot, "platforms.json"))
const skills = readJson(join(canonicalRoot, "skills.json"))
const checkOnly = process.argv.includes("--check")
const managedMarker = "CODING_AGENT_KIT_MANAGED"
const drift = []

for (const [platformId, platform] of Object.entries(platforms)) {
  const outputRoot = join(repo, platform.output)
  const expectedDirectories = new Set()

  for (const [role, metadata] of Object.entries(skills)) {
    const skillName = `${platform.skillPrefix}${role}`
    const skillDirectory = join(outputRoot, skillName)
    const skillPath = join(skillDirectory, "SKILL.md")
    const templatePath = join(canonicalRoot, role, "SKILL.md.template")
    const values = createTemplateValues(platform, skillName)
    const content = render(readFileSync(templatePath, "utf8"), values, templatePath)

    expectedDirectories.add(skillName)
    syncFile(skillPath, content)

    if (platform.codexMetadata) {
      const metadataPath = join(skillDirectory, "agents", "openai.yaml")
      syncFile(metadataPath, renderCodexMetadata(skillName, metadata))
    }
  }

  if (!existsSync(outputRoot)) continue
  for (const entry of readdirSync(outputRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || expectedDirectories.has(entry.name)) continue
    const skillPath = join(outputRoot, entry.name, "SKILL.md")
    if (!existsSync(skillPath)) continue
    if (!readFileSync(skillPath, "utf8").includes(managedMarker)) continue

    if (checkOnly) {
      drift.push(`${relative(skillPath)} is a stale generated skill`)
    } else {
      rmSync(join(outputRoot, entry.name), { recursive: true, force: true })
    }
  }

  if (!platformId || !platform.label) {
    throw new Error("Every platform mapping must have an id and label")
  }
}

if (drift.length > 0) {
  console.error("Generated skill files are out of date:")
  for (const item of drift) console.error(`- ${item}`)
  console.error("Run `npm run generate:skills` and review the generated diff.")
  process.exit(1)
}

console.log(checkOnly ? "Generated skills are current." : "Generated skills updated.")

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"))
}

function invoke(platform, role) {
  return `${platform.invocationPrefix}${platform.skillPrefix}${role}${platform.invocationSuffix ?? ""}`
}

function createTemplateValues(platform, skillName) {
  const values = {
    MANAGED_VERSION: packageVersion,
    PERSONAL_SKILLS: platform.personalSkills,
    PLATFORM_NAME: platform.label,
    PROJECT_GUIDANCE: platform.projectGuidance,
    PROJECT_SKILLS: platform.projectSkills,
    PROTECTED_SETTINGS: platform.protectedSettings,
    SKILL_METADATA_GUIDANCE: platform.codexMetadata
      ? "For Codex, add `agents/openai.yaml` with quoted interface strings and a short default prompt that explicitly names `$<skill-name>`."
      : "Create only metadata documented by the target platform; do not invent unsupported files.",
    SKILL_NAME: skillName,
  }

  for (const role of Object.keys(skills)) {
    values[`INVOKE_${role.toUpperCase().replaceAll("-", "_")}`] = invoke(platform, role)
  }

  return values
}

function render(template, values, templatePath) {
  const rendered = template.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    if (!(key in values)) throw new Error(`Unknown token ${match} in ${relative(templatePath)}`)
    return values[key]
  })

  const unresolved = rendered.match(/\{\{[^}]+\}\}/g)
  if (unresolved) {
    throw new Error(`Unresolved tokens in ${relative(templatePath)}: ${unresolved.join(", ")}`)
  }
  if (!rendered.startsWith("---\n") || !rendered.includes("\n---\n")) {
    throw new Error(`Invalid skill frontmatter in ${relative(templatePath)}`)
  }
  return `${rendered.trimEnd()}\n`
}

function renderCodexMetadata(skillName, metadata) {
  const defaultPrompt = `Use $${skillName} to ${lowercaseFirst(metadata.defaultPrompt)}`
  return [
    `# CODING_AGENT_KIT_MANAGED version=${packageVersion}`,
    "interface:",
    `  display_name: ${JSON.stringify(`Coding Agent: ${metadata.displayName}`)}`,
    `  short_description: ${JSON.stringify(metadata.shortDescription)}`,
    `  default_prompt: ${JSON.stringify(defaultPrompt)}`,
    "",
  ].join("\n")
}

function lowercaseFirst(value) {
  return `${value.charAt(0).toLowerCase()}${value.slice(1)}`
}

function syncFile(path, content) {
  const existing = existsSync(path) ? readFileSync(path, "utf8") : null
  if (existing === content) return

  if (checkOnly) {
    drift.push(existing === null ? `${relative(path)} is missing` : `${relative(path)} differs`)
    return
  }

  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function relative(path) {
  return path.startsWith(`${repo}/`) ? path.slice(repo.length + 1) : path
}
