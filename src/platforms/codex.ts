import { homedir } from "node:os"
import { join } from "node:path"
import { PLUGIN_NAME } from "../shared/types.js"
import { PLATFORMS_DIR } from "./base.js"

export const CODEX_DIR = join(PLATFORMS_DIR, "codex")
export const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex")
export const CODEX_AGENTS_OVERRIDE_PATH = join(CODEX_HOME, "AGENTS.override.md")
export const CODEX_AGENTS_DIR = join(homedir(), ".agents")
export const CODEX_SKILLS_DIR = join(CODEX_AGENTS_DIR, "skills")
export const CODEX_PLUGIN_DEST = join(homedir(), "plugins", PLUGIN_NAME)
export const CODEX_MARKETPLACE_PATH = join(CODEX_AGENTS_DIR, "plugins", "marketplace.json")
