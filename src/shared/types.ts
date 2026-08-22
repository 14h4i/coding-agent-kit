export const CLI_NAME = "coding-agent-kit"
export const PLUGIN_NAME = "coding-agent-kit"

export const SUPPORTED_LANGS = ["en", "vi", "ja", "ko", "zh", "es", "fr", "de"] as const
export type Lang = typeof SUPPORTED_LANGS[number]

export const TARGETS = ["opencode", "codex", "antigravity", "claude"] as const
export type Target = typeof TARGETS[number]

export type CommandOptions = {
  target?: Target
  lang?: string
  dryRun: boolean
  force: boolean
  refresh: boolean
}

export type AgentsAction = "created" | "updated" | "appended" | "overwritten"

export type AgentsPlan = {
  path: string
  action: AgentsAction
  block: string
  content: string
  existingBlock: { start: number; end: number } | null
}

export type StatusItem = {
  label: string
  ok: boolean
  warning?: boolean
  version?: string | null
  stale?: boolean
  note?: string
}

export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  vi: "Tiếng Việt",
  ja: "日本語",
  ko: "한국어",
  zh: "中文（简体）",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
}
