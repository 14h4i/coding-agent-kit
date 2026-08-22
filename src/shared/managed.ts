import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { dirname, join, relative } from "node:path"

export type ManagedSyncResult = {
  copied: string[]
  skipped: string[]
  removed: string[]
}

type SyncOptions = {
  overwrite?: boolean
  force?: boolean
  dryRun?: boolean
  marker?: string
  allowUnmarkedOverwrite?: boolean
  transform?: (relativePath: string, content: string) => string
}

type FileEntry = {
  absolutePath: string
  relativePath: string
}

function walkFiles(root: string, current = root): FileEntry[] {
  if (!existsSync(current)) return []

  const entries: FileEntry[] = []
  for (const name of readdirSync(current)) {
    const absolutePath = join(current, name)
    if (statSync(absolutePath).isDirectory()) {
      entries.push(...walkFiles(root, absolutePath))
    } else {
      entries.push({
        absolutePath,
        relativePath: relative(root, absolutePath).replace(/\\/g, "/"),
      })
    }
  }
  return entries
}

function hasMarker(path: string, marker: string): boolean {
  try {
    return readFileSync(path, "utf-8").includes(marker)
  } catch {
    return false
  }
}

function isTextFile(path: string): boolean {
  return path.endsWith(".md") || path.endsWith(".json") || path.endsWith(".txt") ||
    path.endsWith(".yaml") || path.endsWith(".yml")
}

function canOverwriteDestination(
  destination: string,
  options: Required<Pick<SyncOptions, "force" | "allowUnmarkedOverwrite" | "marker">>
): boolean {
  if (options.force || options.allowUnmarkedOverwrite) return true
  if (!isTextFile(destination)) return false
  return hasMarker(destination, options.marker)
}

export function syncManagedDirectory(
  sourceRoot: string,
  destinationRoot: string,
  options: SyncOptions = {}
): ManagedSyncResult {
  const overwrite = options.overwrite ?? false
  const force = options.force ?? false
  const dryRun = options.dryRun ?? false
  const marker = options.marker ?? "CODING_AGENT_KIT_MANAGED"
  const allowUnmarkedOverwrite = options.allowUnmarkedOverwrite ?? false
  const transform = options.transform ?? ((_relativePath: string, content: string) => content)
  const result: ManagedSyncResult = { copied: [], skipped: [], removed: [] }
  const sourceFiles = walkFiles(sourceRoot)
  const sourcePaths = new Set(sourceFiles.map(file => file.relativePath))

  if (!dryRun && !existsSync(destinationRoot)) mkdirSync(destinationRoot, { recursive: true })

  for (const sourceFile of sourceFiles) {
    const destination = join(destinationRoot, sourceFile.relativePath)
    if (existsSync(destination)) {
      if (!overwrite || !canOverwriteDestination(destination, { force, allowUnmarkedOverwrite, marker })) {
        result.skipped.push(sourceFile.relativePath)
        continue
      }
    }

    const content = transform(sourceFile.relativePath, readFileSync(sourceFile.absolutePath, "utf-8"))
    if (!dryRun) {
      mkdirSync(dirname(destination), { recursive: true })
      writeFileSync(destination, content)
    }
    result.copied.push(sourceFile.relativePath)
  }

  for (const destinationFile of walkFiles(destinationRoot)) {
    if (sourcePaths.has(destinationFile.relativePath)) continue
    if (!hasMarker(destinationFile.absolutePath, marker)) continue

    if (!dryRun) rmSync(destinationFile.absolutePath, { force: true })
    result.removed.push(destinationFile.relativePath)
  }

  if (!dryRun) removeEmptyDirectories(destinationRoot)
  return result
}

export function pruneManagedDirectories(
  destinationRoot: string,
  sourceDirectoryNames: Set<string>,
  marker = "CODING_AGENT_KIT_MANAGED",
  dryRun = false
): string[] {
  if (!existsSync(destinationRoot)) return []
  const removed: string[] = []

  for (const name of readdirSync(destinationRoot)) {
    const child = join(destinationRoot, name)
    if (!statSync(child).isDirectory() || sourceDirectoryNames.has(name)) continue

    const files = walkFiles(child)
    if (files.length === 0 || files.some(file => !hasMarker(file.absolutePath, marker))) continue
    if (!dryRun) rmSync(child, { recursive: true, force: true })
    removed.push(name)
  }

  return removed
}

function removeEmptyDirectories(root: string, current = root) {
  if (!existsSync(current) || !statSync(current).isDirectory()) return
  for (const name of readdirSync(current)) {
    const child = join(current, name)
    if (statSync(child).isDirectory()) removeEmptyDirectories(root, child)
  }
  if (current !== root && readdirSync(current).length === 0) rmSync(current, { recursive: true, force: true })
}

export function isOwnedPluginDirectory(
  directory: string,
  manifestRelativePath: string,
  pluginName: string
): boolean {
  const manifestPath = join(directory, manifestRelativePath)
  if (!existsSync(manifestPath)) return false
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as unknown
    return typeof manifest === "object" && manifest !== null &&
      !Array.isArray(manifest) &&
      "name" in manifest && (manifest as { name?: unknown }).name === pluginName
  } catch {
    return false
  }
}

export function extractManagedVersion(text: string): string | null {
  const match = text.match(/version=([0-9]+(?:\.[0-9]+){0,2}(?:[-+][A-Za-z0-9.-]+)?)/)
  return match?.[1] ?? null
}
