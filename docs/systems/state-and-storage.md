# State and Storage

## Global DevLab Repo

**DevLab's source of truth** should be a dedicated GitHub repo named `devlab`.

This repo contains:

- DevLab CLI source code
- northstar docs
- systems docs
- agent runner adapters
- node tooling
- project templates
- policy defaults
- schemas
- setup docs

This repo is the "system of record" for DevLab infrastructure, not for user projects.

## Local DevLab Home

Temporary runtime state should live **outside active projects by default**.

Suggested layout:

```
~/.devlab/
  config/                    (user settings, agent tokens, etc.)
  tasks/                     (execution records from all tasks)
  worktrees/                 (git worktrees for tasks)
  logs/                      (full logs, if requested)
  approvals/                 (approval records)
  node-status/               (node health/availability state)
  agent-status/              (agent availability, rate-limit state)
  cache/                     (cached docs, search index, etc.)
```

### config/

User settings and credentials:

```
~/.devlab/config/
  user.json                  (user settings)
  agents/
    codex-token
    claude-token
    copilot-token
  nodes/
    local.json               (local node profile)
```

### tasks/

Execution records from all tasks (across all projects):

```
~/.devlab/tasks/
  task-1/
    task-packet.json
    context-bundle.json
    execution-record.json
    summary.md
  task-2/
    ...
```

### worktrees/

Git worktrees created by DevLab:

```
~/.devlab/worktrees/
  project-name/
    task-1-slug/
    task-2-slug/
```

### logs/

Full logs (only when debugging or high-risk):

```
~/.devlab/logs/
  task-1-debug.log
  agent-health-check.log
```

### approvals/

Approval records for audit:

```
~/.devlab/approvals/
  task-1-approval.json
```

### node-status/

Current state of known nodes:

```
~/.devlab/node-status/
  local.json                 (availability, health check results)
```

### agent-status/

Current state of known agents:

```
~/.devlab/agent-status/
  codex.json                 (availability, rate-limit state)
  claude.json
```

### cache/

Optional caching:

```
~/.devlab/cache/
  doc-index.json             (searchable index of architecture docs)
  recent-projects.json       (recently used projects)
```

## Project-Local Committed Adapter

Inside project repo, **committed** files:

```
AGENTS.md
.dev/
  project.json
  commands.md
  agent-overrides.md
```

These define the project's conventions and are version-controlled.

## What NOT to Store in Project

Inside project repo, **not preferred by default** (DevLab should store these in ~/.devlab/ instead):

```
runtime logs
agent scratchpads
global DevLab internals
node status
cost/rate-limit state
user settings
agent credentials
approval records
```

These are runtime/user-specific state, not project configuration.

## Storage Strategy

### Committed (in project repo)

- Project adapter files (AGENTS.md, .dev/*)
- Project-specific documentation
- Source code and tests

### Per-User (in ~/.devlab/)

- User credentials and tokens
- Execution records
- Task state
- Approval records
- Agent/node status

### Optional (in ~/.devlab/)

- Search indexes
- Cache
- Full debug logs

This separation means:
- Teams can share project conventions (through adapter files)
- Individual users keep their own credentials (no repo secrets)
- Execution history is per-user (can't interfere across team)
- DevLab can be cleanly uninstalled (rm -rf ~/.devlab)

## v0.1 State and Storage

For v0.1:

1. Establish ~/.devlab/ directory structure
2. Store tasks in ~/.devlab/tasks/
3. Create worktrees in ~/.devlab/worktrees/
4. Read project adapter from project root (AGENTS.md, .dev/)
5. Don't store state in project repo
6. Save execution records with required fields
7. Later: add user config, agent token management, etc.
