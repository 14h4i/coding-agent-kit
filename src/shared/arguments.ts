import chalk from "chalk"
import { type CommandOptions, TARGETS, type Target } from "./types.js"

export type ParsedCommandLine = {
  command: string | undefined
  options: CommandOptions
}

export function parseCommandLine(argv = process.argv): ParsedCommandLine {
  const command = argv[2]
  return {
    command,
    options: {
      target: getTargetArg(argv),
      lang: getLangArg(argv, command),
      dryRun: argv.includes("--dry-run"),
      force: argv.includes("--force"),
      refresh: argv.includes("--refresh"),
    },
  }
}

function getArgValue(argv: string[], flag: string): string | undefined {
  const index = argv.indexOf(flag)
  if (index === -1) return undefined
  const value = argv[index + 1]
  return value && !value.startsWith("--") ? value : undefined
}

function getTargetArg(argv: string[]): Target | undefined {
  const value = getArgValue(argv, "--target")
  if (!value) return undefined
  if (value === "all") {
    console.log(chalk.red("Target 'all' is not supported. Install one platform at a time."))
    process.exit(1)
  }
  if ((TARGETS as readonly string[]).includes(value)) return value as Target
  console.log(chalk.red(`Unsupported target: ${value}`))
  console.log(`Use one of: ${TARGETS.join(", ")}`)
  process.exit(1)
}

function getLangArg(argv: string[], command?: string): string | undefined {
  const flagValue = getArgValue(argv, "--lang")
  if (flagValue) return flagValue
  if (command === "lang") {
    const value = argv[3]
    return value && !value.startsWith("--") ? value : undefined
  }
  return undefined
}
