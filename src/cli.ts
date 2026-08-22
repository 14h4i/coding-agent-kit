import { runCli } from "./platforms/commands.js"
import { parseCommandLine } from "./shared/arguments.js"

const { command, options } = parseCommandLine()
await runCli(command, options)
