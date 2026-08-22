import { homedir } from "node:os"
import { join } from "node:path"
import { PLUGIN_NAME } from "../shared/types.js"
import { PLATFORMS_DIR } from "./base.js"

export const CLAUDE_DIR = join(PLATFORMS_DIR, "claude")
export const CLAUDE_CONFIG_DIR = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude")
export const CLAUDE_GLOBAL_INSTRUCTIONS_PATH = join(CLAUDE_CONFIG_DIR, "CLAUDE.md")
export const CLAUDE_PLUGIN_DEST = join(CLAUDE_CONFIG_DIR, "skills", PLUGIN_NAME)
