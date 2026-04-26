# Runner Contract

## What is a Runner?

A **runner** is anything DevLab can ask to perform a task inside a workspace.

The runner is the **adapter layer** for:
- Codex (API)
- Claude Code (API/CLI)
- Copilot (IDE/handoff)
- Gemini CLI (API)
- local models (Ollama, LM Studio)
- scripts or tools
- manual handoff (user)

Every agent integration should become a runner adapter.

## Runner Input

A runner receives:

```json
{
  "task_packet": { /* ... */ },
  "context_bundle": { /* ... */ },
  "workspace_path": "~/.devlab/worktrees/project/task-123-slug/",
  "branch_name": "devlab/task-123-slug",
  "allowed_tools": ["shell", "git", "filesystem", "..."],
  "approval_constraints": {
    "requireApprovalFor": ["secrets", "prod_deploy", "schema_change"]
  },
  "quality_gates": ["test", "lint", "build", "typecheck"],
  "max_iterations": 3
}
```

### Input Details

- **task_packet**: The structured task (goal, non-goals, context, constraints, etc.)
- **context_bundle**: Packaged project context, adapter files, architecture docs, etc.
- **workspace_path**: Absolute path to the isolated worktree where work should happen
- **branch_name**: Git branch name (e.g., `devlab/task-123-slug`)
- **allowed_tools**: List of tools the runner is permitted to use (constrained by risk tier)
- **approval_constraints**: Actions that require explicit user approval (e.g., secrets, prod deploy)
- **quality_gates**: Checks to run after implementation (test, lint, build, typecheck, etc.)
- **max_iterations**: How many retry attempts before giving up

## Runner Output

A runner produces:

```json
{
  "runner_id": "manual-handoff-v0.1",
  "status": "success",
  "summary": "Fixed BLE graph rendering bug. Changed 3 files, all tests passing.",
  "files_changed": [
    "src/graph/renderer.ts",
    "src/graph/types.ts",
    "tests/graph/renderer.test.ts"
  ],
  "commands_run": [
    "npm test",
    "npm run lint"
  ],
  "tests_run": [
    { "command": "npm test", "status": "passed", "output": "..." }
  ],
  "approvals_requested": [],
  "errors": [],
  "confidence": 0.95,
  "follow_up_recommendations": [
    "Consider adding integration test for BLE graph with multiple data sources"
  ],
  "raw_log_path": "/optional/path/to/raw/log.txt"
}
```

### Output Details

- **runner_id**: Identifier for which runner produced this (e.g., `codex-v0.1`, `manual-handoff`)
- **status**: success | partial_success | failed | blocked_needs_approval | blocked_missing_capability | blocked_rate_limited | blocked_auth_failed | cancelled
- **summary**: Human-readable summary of what was done
- **files_changed**: List of files modified
- **commands_run**: List of commands executed (not necessarily full output)
- **tests_run**: Test results with status and output
- **approvals_requested**: If status is `blocked_needs_approval`, list what approvals are needed
- **errors**: List of errors encountered
- **confidence**: Numeric confidence 0.0-1.0 in the result quality
- **follow_up_recommendations**: Suggestions for next steps or improvements
- **raw_log_path**: Optional path to full raw execution log for debugging

## Status Values

- **success**: All work completed and quality gates passed
- **partial_success**: Some work completed, but some goals not met or some checks failed
- **failed**: Attempt to implement but error/failure occurred
- **blocked_needs_approval**: Can't proceed without user approval for a risky action
- **blocked_missing_capability**: Required capability not available (e.g., CUDA, Android emulator)
- **blocked_rate_limited**: Rate limit hit on an external service
- **blocked_auth_failed**: Authentication failed for a required service
- **cancelled**: User cancelled the task

## Automation Levels

Runners operate at different automation levels:

### Fully Automated

- Codex API runner: DevLab invokes API, gets result
- Claude Code API runner (if available): DevLab invokes API, gets result
- Local model runner: DevLab invokes local model, gets result

### Semi-Automated

- Copilot handoff: DevLab generates prompt, user pastes into Copilot, Copilot runs in IDE
- GitHub issue runner: DevLab creates issue in GitHub, runs on workflow/action

### Manual Handoff

- First-class MVP runner for v0.1
- DevLab builds complete prompt and context package
- User pastes into Copilot/Claude/Codex/etc.
- User lets the tool run or provides guidance
- User pastes result back
- DevLab records outcome

## Design Rule

Every agent integration should become a runner adapter.

Runners abstract away the differences between agents and provide a consistent interface to DevLab.

## v0.1 Runner

For v0.1, implement:

1. **Manual handoff runner**: builds prompt, guides user through paste-in/paste-out workflow
2. **Optionally**: one additional runner (Codex, Claude Code, or local model) if it has stable interface

Later runners can include:
- Codex API runner
- Claude Code API/CLI runner
- Copilot advanced integration
- Gemini CLI runner
- Ollama/LM Studio runners
- GitHub Actions runner
