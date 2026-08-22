import { homedir } from "node:os"
import { join } from "node:path"
import { PLUGIN_NAME } from "../shared/types.js"
import { PLATFORMS_DIR } from "./base.js"

export const ANTIGRAVITY_DIR = join(PLATFORMS_DIR, "antigravity")
export const ANTIGRAVITY_CONFIG_DIR = join(homedir(), ".gemini", "config")
export const ANTIGRAVITY_APP_DATA_DIR = join(homedir(), ".gemini", "antigravity")
export const ANTIGRAVITY_CLI_DIR = join(homedir(), ".gemini", "antigravity-cli")
export const ANTIGRAVITY_APP_PLUGIN_DEST = join(ANTIGRAVITY_CONFIG_DIR, "plugins", PLUGIN_NAME)
export const ANTIGRAVITY_CLI_PLUGIN_DEST = join(ANTIGRAVITY_CLI_DIR, "plugins", PLUGIN_NAME)
