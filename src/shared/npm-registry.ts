import { existsSync, statSync } from "node:fs"
import { isRecord, readJsonFile, writeJsonFile } from "./json.js"
import { compareVersions } from "./version.js"

const CACHE_TTL_MS = 24 * 60 * 60 * 1000

export type LatestVersionResult = {
  version: string | null
  source: "cache" | "registry" | "fallback" | "unavailable"
}

type LatestVersionOptions = {
  packageName: string
  currentVersion: string
  cachePath: string
  refresh?: boolean
}

export async function getLatestNpmVersion({
  packageName,
  currentVersion,
  cachePath,
  refresh = false,
}: LatestVersionOptions): Promise<LatestVersionResult> {
  const cachedVersion = readCachedVersion(cachePath)
  const cacheAge = existsSync(cachePath) ? getCacheAgeMs(cachePath) : null
  const cacheIsFresh = cacheAge !== null && cacheAge < CACHE_TTL_MS
  const cacheIsBehindLocal = compareVersions(cachedVersion, currentVersion) === -1

  if (!refresh && cachedVersion && cacheIsFresh && !cacheIsBehindLocal) {
    return { version: cachedVersion, source: "cache" }
  }

  let timeout: ReturnType<typeof setTimeout> | undefined
  try {
    const controller = new AbortController()
    timeout = setTimeout(() => controller.abort(), 1500)
    const registryUrl = process.env.CODING_AGENT_KIT_NPM_LATEST_URL ||
      `https://registry.npmjs.org/${packageName}/latest`
    const response = await fetch(registryUrl, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`npm registry returned ${response.status}`)
    const body: unknown = await response.json()
    if (!isRecord(body) || typeof body.version !== "string") {
      throw new Error("npm registry response has no version")
    }
    try {
      writeJsonFile(cachePath, { version: body.version, checkedAt: new Date().toISOString() })
    } catch {
      // Cache writes are best-effort; the fetched result remains valid.
    }
    return { version: body.version, source: "registry" }
  } catch {
    return cachedVersion
      ? { version: cachedVersion, source: "fallback" }
      : { version: null, source: "unavailable" }
  } finally {
    if (timeout) clearTimeout(timeout)
  }
}

function readCachedVersion(path: string): string | null {
  if (!existsSync(path)) return null
  try {
    const cached = readJsonFile(path)
    return isRecord(cached) && typeof cached.version === "string" ? cached.version : null
  } catch {
    return null
  }
}

function getCacheAgeMs(path: string): number | null {
  try {
    return Date.now() - statSync(path).mtimeMs
  } catch {
    return null
  }
}
