# Changelog

## [1.5.1] - 2026-12-03

### Changed

- Recommend starting implementation and the separate feature review in a new
  session, since saved designs and plans carry the workflow state.
- Documented session and effort-level guidance for the Claude workflow.

## [1.5.0] - 2026-09-09

### Added

- Added structured token usage, tool-call counts, repeated-command candidates,
  and prompt comparison metadata to optional behavioral eval reports.
- Added eval scenarios for approved plan writing, bounded Vietnamese requests,
  and focused feature reviews.

### Changed

- Reuse scoped approvals and ask only about unresolved material decisions
  across platform guidance, skills, and language overlays.
- Clarify that requested design, plan, and documentation artifacts are
  authorized without authorizing implementation.
- Reuse current context and valid verification evidence, while preserving
  required repository checks and saved design prerequisites.
- Scale implementation guidance and review reports to the work, avoid
  artificial alternatives, and continue approved full-plan tasks without
  repeated confirmation. Feature review remains a separate step.

## [1.4.2] - 2026-08-24

### Changed

- Made project analysis recommend Initialize as an optional next step only when
  durable project guidance is absent or incomplete.

## [1.4.1] - 2026-08-22

### Fixed

- Kept Codex plugin prompt suggestions within the current three-item limit.
- Aligned skill-creator eval contracts with required Codex presentation
  metadata and protected-path sandbox requirements.

### Changed

- Split first-turn architectural design evaluation from approved design
  persistence.
- Added command, model, sandbox, duration, and workspace-change evidence to
  optional behavioral eval reports.

## [1.4.0] - 2026-08-22

### Added

- Added a root-cause-first debugging skill for Codex, OpenCode, Antigravity,
  and Claude.
- Added Codex skill presentation metadata and interactive developer-tool
  plugin capabilities.
- Added `status --refresh` for an explicit npm version recheck.

### Changed

- Added adaptive routing for read-only analysis, bounded changes, and feature
  design; project scanning is now read-only unless Initialize mode is requested.
- Strengthened design, plan, implementation, verification, and review contracts
  while reducing repeated global prompt instructions.
- Made npm version caching revalidate when the local package is newer and label
  offline cache fallback accurately.
- Centralized cross-platform skills in deterministic canonical templates and
  separated CLI argument parsing, JSON, detection, managed-file, version, and
  registry helpers.

## [1.3.0] - 2026-07-20

### Added

- Added managed-file synchronization that prunes stale kit-owned files while
  preserving user-created files.
- Added Codex override detection and Codex/Claude runtime plugin status checks.
- Added shared workflow contracts and regression tests for all supported
  targets.

### Changed

- Hardened plugin ownership checks for install, update, and uninstall.
- Made the Antigravity manifest compatible with the current CLI schema.
- Added safer OpenCode workflow permissions and removed unsolicited MCP/config
  changes from project scanning.
- Reduced repeated workflow instructions and clarified action boundaries for
  current coding models.

## [1.2.2] - 2026-07-03

### Changed

- Required saved `*-design.md` artifacts before creating feature plans.
- Made brainstorm skills verify and report the saved design doc before
  handing off to plan generation.
- Made review skills stop when the design doc or plan artifact is missing.

## [1.2.1] - 2026-07-01

### Changed

- Clarified README feature workflow wording to avoid repeating the final
  review command.

## [1.2.0] - 2026-07-01

### Added

- Added `implement-plan` as an accelerated implementation skill for Codex,
  opencode, Antigravity, and Claude.
- Added the opencode `/implement-plan` command.

### Changed

- Clarified when to use one-task implementation versus full-plan
  implementation across README, global guidance, and plan/implement skills.
- Bumped package version, managed file markers, and plugin manifests to
  `1.2.0`.

## [1.1.0] - 2026-06-25

### Added

- Added `antigravity` target with native Google Antigravity plugin installs for
  app/editor and CLI surfaces.
- Added `claude` target with a Claude Code skills-directory plugin and managed
  global `CLAUDE.md` guidance block.
- Added install, update, uninstall, status, and language support for
  `antigravity` and `claude`.

### Changed

- Bumped managed file markers and plugin manifests to `1.1.0`.
- Documented native install paths and workflow invocation for all supported
  targets.

## [1.0.4] - 2026-06-24

### Added

- Added `uninstall --target <opencode|codex>` for removing kit-managed files
  and blocks.
- Added installed version and stale file reporting to `status`.
- Added npm latest-version checks to `status` with a local cache.

### Changed

- Changed opencode `AGENTS.md` installs to use a managed block with append,
  overwrite, and cancel choices.
- Added managed markers to opencode skills and commands for safer status and
  uninstall behavior.

## [1.0.3] - 2026-06-24

### Changed

- Added an optional Codex plugin record install/refresh prompt when the
  `codex` command is available.
- Pinned `esbuild` to a patched version through npm overrides.

## [1.0.2] - 2026-06-24

### Changed

- Improved Codex install UX for existing `~/.codex/AGENTS.md` files with
  append, overwrite, and cancel choices.
- Broadened Codex detection to include command, app, IDE extension, and config
  signals.
- Clarified README guidance for Codex app, IDE extension, and command-line
  plugin usage.

## [1.0.1] - 2026-06-24

### Changed

- Updated README wording for the one-platform-at-a-time install flow.

## [1.0.0] - 2026-06-24

Initial release of `coding-agent-kit`.

### Added

- `coding-agent-kit` CLI with `install`, `update`, `status`, `lang`, and
  `help` commands.
- Per-platform install flow with `--target codex` or `--target opencode`.
- `--dry-run` support for previewing file writes.
- `--force` support for replacing conflicting managed Codex skills.
- Codex global guidance block for `~/.codex/AGENTS.md`.
- Codex personal skills under `~/.agents/skills/`.
- Local Codex plugin bundle and personal marketplace entry.
- opencode global AGENTS, `coding-agent-*` skills, commands, and
  `opencode.json` setup.
- Platform-oriented source layout under `kit/platforms/` with shared language
  overlays under `kit/shared/`.
- Communication language overlays for `en`, `vi`, `ja`, `ko`, `zh`, `es`,
  `fr`, and `de`.
