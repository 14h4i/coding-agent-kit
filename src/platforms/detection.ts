import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, statSync } from "node:fs"
import { homedir, platform } from "node:os"
import { join } from "node:path"
import { isRecord, readJsonFile } from "../shared/json.js"
import {
  ANTIGRAVITY_APP_DATA_DIR,
  ANTIGRAVITY_CLI_DIR,
  ANTIGRAVITY_CONFIG_DIR,
} from "./antigravity.js"
import { CLAUDE_CONFIG_DIR } from "./claude.js"
import { CODEX_HOME } from "./codex.js"

export function checkTool(command: string): { installed: boolean; version?: string } {
  try {
    const result = spawnSync(command, ["--version"], { encoding: "utf-8" })
    if (result.status === 0) {
      const output = result.stdout.trim() || result.stderr.trim()
      return { installed: true, version: output }
    }
    return { installed: false }
  } catch {
    return { installed: false }
  }
}

export function getOpencodeInstallHint(): string {
  const os = platform()
  if (os === "darwin") return [
    "  brew install anomalyco/tap/opencode",
    "  # or",
    "  npm install -g opencode-ai",
  ].join("\n")
  if (os === "linux") return [
    "  curl -fsSL https://opencode.ai/install | bash",
    "  # or",
    "  npm install -g opencode-ai",
  ].join("\n")
  return "  npm install -g opencode-ai"
}

function findIdeExtensions(agent: "codex" | "claude"): string[] {
  const roots = [
    { label: "VS Code extension", path: join(homedir(), ".vscode", "extensions") },
    { label: "VS Code Insiders extension", path: join(homedir(), ".vscode-insiders", "extensions") },
    { label: "Cursor extension", path: join(homedir(), ".cursor", "extensions") },
    { label: "Windsurf extension", path: join(homedir(), ".windsurf", "extensions") },
  ]
  const found: string[] = []

  for (const root of roots) {
    if (!existsSync(root.path)) continue
    let entries: string[]
    try {
      entries = readdirSync(root.path)
    } catch {
      continue
    }

    for (const entry of entries) {
      const entryPath = join(root.path, entry)
      try {
        if (!statSync(entryPath).isDirectory()) continue
      } catch {
        continue
      }

      const entryName = entry.toLowerCase()
      const obviousMatch = agent === "codex"
        ? entryName.includes("openai") && (entryName.includes("codex") || entryName.includes("chatgpt"))
        : entryName.includes("anthropic") && entryName.includes("claude")
      if (obviousMatch) {
        found.push(root.label)
        break
      }

      const packagePath = join(entryPath, "package.json")
      if (!existsSync(packagePath)) continue
      try {
        const pkg = readJsonFile(packagePath)
        if (!isRecord(pkg)) continue
        const publisher = typeof pkg.publisher === "string" ? pkg.publisher.toLowerCase() : ""
        const name = typeof pkg.name === "string" ? pkg.name.toLowerCase() : ""
        const displayName = typeof pkg.displayName === "string" ? pkg.displayName.toLowerCase() : ""
        const description = typeof pkg.description === "string" ? pkg.description.toLowerCase() : ""
        const metadata = `${publisher} ${name} ${displayName} ${description}`
        const manifestMatch = agent === "codex"
          ? publisher === "openai" && (metadata.includes("codex") || metadata.includes("chatgpt"))
          : (publisher.includes("anthropic") || metadata.includes("anthropic")) && metadata.includes("claude")
        if (manifestMatch) {
          found.push(root.label)
          break
        }
      } catch {
        // Detection is best-effort; malformed extension metadata is ignored.
      }
    }
  }

  return found
}

export function detectCodex(): string[] {
  const detected: string[] = []
  if (checkTool("codex").installed) detected.push("command")
  if (platform() === "darwin") {
    const apps = ["/Applications/Codex.app", join(homedir(), "Applications", "Codex.app")]
    if (apps.some(path => existsSync(path))) detected.push("app")
  }
  detected.push(...findIdeExtensions("codex"))
  if (existsSync(CODEX_HOME)) detected.push("config")
  return [...new Set(detected)]
}

export function detectClaude(): string[] {
  const detected: string[] = []
  if (checkTool("claude").installed) detected.push("command")
  if (platform() === "darwin") {
    const apps = [
      "/Applications/Claude.app",
      "/Applications/Claude Code.app",
      join(homedir(), "Applications", "Claude.app"),
      join(homedir(), "Applications", "Claude Code.app"),
    ]
    if (apps.some(path => existsSync(path))) detected.push("app")
  }
  detected.push(...findIdeExtensions("claude"))
  if (existsSync(CLAUDE_CONFIG_DIR)) detected.push("config")
  return [...new Set(detected)]
}

export function detectAntigravity(): string[] {
  const detected: string[] = []
  if (checkTool("agy").installed) detected.push("agy command")
  if (platform() === "darwin") {
    const apps = [
      "/Applications/Antigravity.app",
      "/Applications/Google Antigravity.app",
      join(homedir(), "Applications", "Antigravity.app"),
      join(homedir(), "Applications", "Google Antigravity.app"),
    ]
    if (apps.some(path => existsSync(path))) detected.push("app")
  }
  if (existsSync(ANTIGRAVITY_CONFIG_DIR)) detected.push("global config")
  if (existsSync(ANTIGRAVITY_APP_DATA_DIR)) detected.push("app data")
  if (existsSync(ANTIGRAVITY_CLI_DIR)) detected.push("CLI config")
  return [...new Set(detected)]
}
