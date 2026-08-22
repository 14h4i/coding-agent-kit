import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function readJsonFile(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf-8"))
}

export function writeJsonFile(path: string, value: unknown, dryRun = false) {
  if (dryRun) return
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

export function mergeJson(destPath: string, srcPath: string, dryRun = false) {
  const src = readJsonFile(srcPath)
  const dest = existsSync(destPath) ? readJsonFile(destPath) : {}
  if (!isRecord(src) || !isRecord(dest)) {
    throw new Error(`Cannot merge non-object JSON: ${destPath}`)
  }
  writeJsonFile(destPath, deepMerge(dest, src), dryRun)
}

export function deepMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>
): Record<string, unknown> {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    const sourceValue = source[key]
    const targetValue = target[key]
    if (isRecord(sourceValue) && isRecord(targetValue)) {
      result[key] = deepMerge(targetValue, sourceValue)
    } else if (!(key in target)) {
      result[key] = sourceValue
    }
  }
  return result
}
