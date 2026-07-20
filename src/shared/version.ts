export function parseVersion(value: string | null | undefined): number[] | null {
  if (!value || value === "unknown") return null
  const main = value.split(/[+-]/, 1)[0]
  const parts = main.split(".").map(part => Number(part))
  if (parts.length === 0 || parts.some(part => !Number.isInteger(part) || part < 0)) return null
  while (parts.length < 3) parts.push(0)
  return parts.slice(0, 3)
}

export function compareVersions(a: string | null | undefined, b: string | null | undefined): number | null {
  const left = parseVersion(a)
  const right = parseVersion(b)
  if (!left || !right) return null

  for (let i = 0; i < 3; i += 1) {
    if (left[i] < right[i]) return -1
    if (left[i] > right[i]) return 1
  }
  return 0
}
