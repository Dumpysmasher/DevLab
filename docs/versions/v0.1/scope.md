# v0.1 Scope

## In Scope

### CLI and Bootstrap

- [ ] Node/TypeScript CLI skeleton (package.json, tsconfig, CLI entrypoint)
- [ ] Basic command structure (init, doctor, task, status)
- [ ] Error handling and user feedback

### Configuration and Paths

- [ ] Establish ~/.devlab paths and structure
- [ ] ~/.devlab/config, tasks, worktrees, logs, approvals
- [ ] Initialize on first run

### Project Adapter

- [ ] Read AGENTS.md if present
- [ ] Read .dev/project.json if present
- [ ] Read .dev/commands.md if present
- [ ] Read .dev/agent-overrides.md if present
- [ ] Infer defaults from package.json if adapter missing

### Task Packet

- [ ] Parse natural-language task input
- [ ] Create structured task packet (id, title, goal, risk_level, complexity_level)
- [ ] Deterministic risk/complexity classification

### Work Isolation

- [ ] Check if repo is dirty (warn or refuse)
- [ ] Create git branch (devlab/task-id-slug)
- [ ] Create git worktree (~/.devlab/worktrees/project/task-id-slug/)
- [ ] cd into worktree for all subsequent operations

### Context Bundle

- [ ] Gather project context (git status, branch, git log)
- [ ] Include .dev/ files, AGENTS.md
- [ ] Summarize file tree (directories, counts, not full listing)
- [ ] Include git diff since main (if not too large)
- [ ] Apply redaction for .env, .pem, .key, credentials.json, secrets.*
- [ ] Write context bundle as JSON or Markdown

### Manual Handoff Runner

- [ ] Generate complete prompt/context package
- [ ] Display handoff instructions
- [ ] Guide user through paste-in workflow
- [ ] Accept pasted result
- [ ] Record runner output

### Quality Gates

- [ ] If `.dev/project.json` lists test/lint/build/typecheck, offer to run them
- [ ] Run checks if user agrees or if configured as default
- [ ] Report pass/fail for each check

### Execution Records

- [ ] Create ~/.devlab/tasks/<task-id>/ directory
- [ ] Save task-packet.json
- [ ] Save context-bundle.json/.md
- [ ] Save execution-record.json with required fields
- [ ] Write summary.md (human-readable summary)
- [ ] Show summary to user

### Commands

- [ ] `devlab init` — create or suggest adapter files
- [ ] `devlab doctor` — check basic capabilities (git, node, commands from project.json)
- [ ] `devlab task "..."` — create and run task
- [ ] `devlab status` — show current task or no active task

## Out of Scope

### Routing and Agents

- [ ] Smart local manager (deterministic rules only)
- [ ] Multi-agent orchestration
- [ ] Cost-aware dynamic routing
- [ ] Agent availability health checks (basic CLI check OK, no daemon)
- [ ] Fallback strategies beyond "ask user"

### Runners

- [ ] Codex API automation (manual handoff OK)
- [ ] Claude Code API automation (manual handoff OK)
- [ ] Copilot advanced automation (manual handoff OK)
- [ ] Gemini CLI runner
- [ ] Local model runner (unless simple enough)

### Nodes

- [ ] Remote nodes / SSH execution
- [ ] Node registry
- [ ] Multi-node orchestration
- [ ] Cloud nodes

### Features

- [ ] GitHub PR creation/management
- [ ] GitHub issue integration
- [ ] Web dashboard
- [ ] TUI (terminal UI beyond CLI)
- [ ] Production deployments
- [ ] Schema migrations (support in approval gates, not automation)
- [ ] Autonomous merges

### Extensibility

- [ ] Plugin system
- [ ] Custom runners (beyond template)
- [ ] Custom validators

### Advanced

- [ ] Monorepo support (single-project first)
- [ ] Generated file handling (basic redaction only)
- [ ] Large repo summarization
- [ ] Semantic search over docs

## v0.1 Constraints

- **Single project** — one attached repo at a time
- **Simple deterministic routing** — no AI-based routing
- **Manual handoff first** — user guides execution
- **Local only** — no cloud nodes
- **No multi-agent** — one runner at a time
- **Basic checks** — test/lint/build if available
- **No secrets** — block .env, keys, credentials
- **Recorded** — execution records only, not full logs by default

These constraints ensure v0.1 is **narrow, feasible, and useful**.
