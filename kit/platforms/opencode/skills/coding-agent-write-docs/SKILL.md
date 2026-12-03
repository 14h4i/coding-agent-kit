---
name: coding-agent-write-docs
description: >
  Use when the user asks to write or update durable project documentation, or
  when a completed change materially affects existing docs. Keep documentation
  concise, accurate, and aligned with current behavior.
---

<!-- CODING_AGENT_KIT_MANAGED version=1.5.1 -->

## Process

1. Read the implementation, project guidance, and existing documentation that
   owns the topic. Reuse current context and inspect changed or missing sections.
2. Decide whether documentation has long-term value. Do not record temporary
   implementation chatter or create a new file when an existing section owns
   the content.
3. Update the smallest coherent section, preserving the project's structure,
   terminology, examples, and tone.
4. Include tested commands and concrete behavior. Never include secrets,
   credentials, unsafe local paths, or claims unsupported by current code.
5. Check links, code snippets, command names, and contradictions with nearby
   docs. Run a documentation check when the repository provides one.

Create only the documents the project needs; do not impose a fixed `docs/`
tree. Report changed documentation and validation without repeating the docs.
