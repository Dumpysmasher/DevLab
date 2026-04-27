# Context Bundle

## What is a Context Bundle?

A **context bundle** is the **packaged context** passed to a runner.

The task packet says **what to do**. The context bundle says **what the runner needs to know**.

## Purpose

Runners (agents, tools) need to understand:
- the project structure and conventions
- the architecture and design decisions
- the commands available and how to run them
- known issues or pitfalls
- recent related work
- git status and what has changed

Instead of asking the runner to fetch this itself, DevLab packages it once and passes it along.

## Context Bundle Fields

```json
{
  "context_bundle_id": "ctx-task-123",
  "task_id": "task-123",
  "active_project_root": "/path/to/project",
  "project_summary": "...",
  "relevant_files": [ /* tree of important files */ ],
  "relevant_docs": [ /* architecture docs, readmes */ ],
  "commands": { /* executable commands from .dev/project.json */ },
  "current_errors_or_logs": "...",
  "architecture_notes": "...",
  "known_pitfalls": "...",
  "git_status": "...",
  "recent_related_execution_records": [ /* previous related tasks */ ],
  "redactions_applied": [ /* what was redacted and why */ ],
  "created_at": "2024-01-01T00:00:00Z"
}
```

## Context Sources

Context bundle is assembled from:

- **AGENTS.md** — Project overview, hard rules, architecture docs to read first
- **.dev/project.json** — Project metadata, executable commands, risk rules (source of truth)
- **.dev/commands.md** — Human/agent-readable command guide (examples/caveats)
- **.dev/agent-overrides.md** — Project-specific agent behavior notes
- **Architecture docs** — README files, design docs, architecture decision records
- **Relevant README files** — Project summary, setup, how to contribute
- **git status** — Current branch, changed files, untracked files
- **git diff** — What has changed since main/default branch
- **Recent logs or test output** — If debugging a failure
- **Recent execution records** — What was done recently in this project
- **Manual user notes** — Additional context the user provides in the task

## What NOT to Include

Redaction policy:

- **Never include .env contents** by default
- **Never include private keys** (.pem, .key, id_rsa, etc.)
- **Never include tokens** (GitHub tokens, API keys, etc.)
- **Never include credentials** (passwords, auth strings, etc.)
- **Never include credential-bearing logs** (logs that leak secrets)
- **Block obvious sensitive files** (.env, .env.*, credentials.json, secrets.*)

See [tool-policy-and-approvals.md](tool-policy-and-approvals.md) for more on redaction and secret policy.

## Redactions Applied

Include in the bundle:

```json
"redactions_applied": [
  { "path": ".env", "reason": "sensitive file" },
  { "pattern": "API_KEY=.*", "reason": "credential pattern" }
]
```

So the runner knows what was withheld and why.

## Size and Scope

Context bundles should be **compact and focused**, not wholesale repo dumps.

For v0.1:
- Include task packet in full
- Include repo name, branch, and basic git status
- Include .dev/ adapter files in full
- Include AGENTS.md in full if it exists
- Include up to 10 most relevant docs (by recency or filename match)
- Include git diff of changes since main (if small; summarize if large)
- Include last 3 related execution records (if any)
- Redact secrets and sensitive files
- Summarize file tree (list important directories and counts, don't list every file)

For future versions:
- Add adaptive context selection
- Add semantic search for relevant docs
- Add smart summarization of large diffs

## v0.1 Context Bundle

For v0.1 MVP:

1. Read task packet
2. Read repo name, branch, git status
3. Read and include .dev/ files (project.json, commands.md, agent-overrides.md)
4. Read and include AGENTS.md if present
5. Build file tree summary (list main directories, count files)
6. Read git diff since main branch (summarize if > 100 lines)
7. Get last git log 5 entries (for context)
8. Include recent execution records if found
9. Apply redaction for .env, .*.pem, *.key, credentials.json, secrets.*
10. Produce as JSON or Markdown file in worktree

The context bundle is written to the worktree and passed to the runner.
