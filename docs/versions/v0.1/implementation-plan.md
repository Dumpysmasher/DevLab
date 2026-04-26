# v0.1 Implementation Plan

Ordered implementation phases for v0.1.

## Phase 1: Repo and Bootstrap

**Goal**: Buildable CLI entrypoint

- [ ] Create package.json (Node, TypeScript, basic deps)
- [ ] Create tsconfig.json
- [ ] Create src/cli/index.ts — CLI entrypoint
- [ ] Create src/cli/commands/ directory structure
- [ ] Implement basic CLI (commander or yargs)
- [ ] Implement `devlab --help`
- [ ] Test: `npm run build && npm start -- --help`

## Phase 2: Config and Paths

**Goal**: Establish ~/.devlab infrastructure

- [ ] Create src/core/paths.ts — ~/.devlab path management
- [ ] Create ~/.devlab on first run
- [ ] Create subdirectories: config, tasks, worktrees, logs, approvals
- [ ] Implement path resolution (project root, worktree path, etc.)

## Phase 3: Project Adapter

**Goal**: Read project configuration

- [ ] Create src/core/config.ts — project adapter reader
- [ ] Implement AGENTS.md reader (parse markdown)
- [ ] Implement .dev/project.json reader
- [ ] Implement .dev/commands.md reader
- [ ] Implement .dev/agent-overrides.md reader
- [ ] Fallback: infer from package.json

## Phase 4: Task Packet

**Goal**: Convert input to structured task

- [ ] Create src/tasks/taskPacket.ts — task packet structure
- [ ] Create src/tasks/taskStore.ts — task storage
- [ ] Parse natural-language input
- [ ] Generate task-id (random or incremental)
- [ ] Classify risk (heuristic: high if changes schema/secrets/prod, else low/medium)
- [ ] Classify complexity (heuristic: simple/medium/complex)
- [ ] Build task packet

## Phase 5: Work Isolation

**Goal**: Create branch and worktree

- [ ] Create src/worktrees/worktreeManager.ts
- [ ] Implement git dirty check
- [ ] Generate branch name (devlab/task-id-slug)
- [ ] Generate worktree path (~/.devlab/worktrees/project/task-id-slug)
- [ ] Create branch: `git branch devlab/task-id-slug`
- [ ] Create worktree: `git worktree add -b <branch> <path>`
- [ ] cd into worktree for subsequent operations

## Phase 6: Context Bundle

**Goal**: Package project and task context

- [ ] Create src/context/contextBundle.ts
- [ ] Gather git status, git log
- [ ] Collect .dev/ files, AGENTS.md
- [ ] Build file tree summary
- [ ] Get git diff (limit to reasonable size, summarize if large)
- [ ] Apply redaction (block .env, keys, credentials)
- [ ] Write context bundle as JSON/Markdown file
- [ ] Store in worktree

## Phase 7: Manual Handoff Runner

**Goal**: First runner — guide user through handoff

- [ ] Create src/runners/runner.ts — runner interface
- [ ] Create src/runners/manualHandoffRunner.ts
- [ ] Build complete prompt from task + context
- [ ] Display: "Paste this into Copilot / Claude Code / Codex:"
- [ ] Display prompt
- [ ] Wait for user to paste result
- [ ] Record runner output

## Phase 8: Check Runner

**Goal**: Run configured checks

- [ ] Create src/checks/checkRunner.ts
- [ ] Read commands from .dev/project.json (test, lint, build, typecheck)
- [ ] Ask user which checks to run (or use defaults)
- [ ] Run checks in worktree: `npm test`, `npm run lint`, etc.
- [ ] Collect pass/fail status and output
- [ ] Report results

## Phase 9: Execution Records

**Goal**: Save task outcome

- [ ] Create src/records/executionRecord.ts
- [ ] Create ~/.devlab/tasks/<task-id>/ directory
- [ ] Write task-packet.json
- [ ] Write context-bundle.json/.md
- [ ] Write execution-record.json (task_id, final_status, files_changed, commands_run, tests_run, summary, risks)
- [ ] Write summary.md (human-readable)

## Phase 10: Summary Output

**Goal**: Show user what happened

- [ ] Display final status (success, failed, blocked, etc.)
- [ ] Show files changed (git diff summary)
- [ ] Show checks passed/failed
- [ ] Show known risks
- [ ] Show next steps (review branch, merge, etc.)
- [ ] Link to execution record path

## Phase 11: Commands

**Goal**: Implement CLI commands

- [ ] `devlab init` — create or suggest adapter files
  - [ ] If adapter files exist, ask before overwriting
  - [ ] Create AGENTS.md, .dev/project.json, .dev/commands.md, .dev/agent-overrides.md
  
- [ ] `devlab doctor` — check capabilities
  - [ ] Check git installed
  - [ ] Check node/npm/pnpm installed
  - [ ] Try to run commands from .dev/project.json (dry-run)
  - [ ] Report findings
  
- [ ] `devlab task "..."` — create and run task
  - [ ] Orchestrate phases 2-10 above
  
- [ ] `devlab status` — show current task or idle
  - [ ] Check if active worktree exists
  - [ ] Show task info if active

## Phase 12: Testing and Polish

- [ ] Integration test: create task, run on real project
- [ ] Error handling: dirty repo, git worktree conflicts, command failures
- [ ] User feedback: clear messages, helpful errors
- [ ] Documentation: update README, AGENTS.md for this repo

## Implementation Order

Do phases in order: 1→2→3→...→12

Each phase should:
- [ ] Compile and run
- [ ] Have basic tests
- [ ] Not break earlier phases

After phase 10, you have a working v0.1 MVP.

Phases 11-12 add CLI commands and polish.
