import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { CLI_NAME } from "../shared/types.js"

const bundleDirectory = dirname(fileURLToPath(import.meta.url))

export const KIT_DIR = join(bundleDirectory, "../kit")
export const PLATFORMS_DIR = join(KIT_DIR, "platforms")
export const SHARED_DIR = join(KIT_DIR, "shared")
export const OVERLAYS_DIR = join(SHARED_DIR, "overlays")
export const PACKAGE_JSON_PATH = join(bundleDirectory, "../package.json")
export const NPM_LATEST_CACHE_PATH = join(homedir(), ".cache", CLI_NAME, "npm-latest.json")
