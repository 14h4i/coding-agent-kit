import { homedir } from "node:os"
import { join } from "node:path"
import { PLATFORMS_DIR } from "./base.js"

export const OPENCODE_DIR = join(PLATFORMS_DIR, "opencode")
export const OPENCODE_CONFIG_DIR = join(homedir(), ".config", "opencode")
