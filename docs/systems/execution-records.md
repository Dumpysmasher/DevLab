# Execution Records

## Purpose

DevLab should keep **concise execution records by default** and full logs only when debugging, high-risk, or explicitly requested.

Execution records provide:
- accountability (what happened and why)
- resume capability (restart from where it stopped)
- audit trail (for security/compliance review)
- agent work inspection (what did the agent do?)

## Default Execution Record Fields

```json
{
  "task_id": "task-42",
  "task_summary": "Fix BLE graph rendering bug",
  "start_time": "2024-01-01T10:00:00Z",
  "end_time": "2024-01-01T10:15:30Z",
  "active_project": "/path/to/project",
  "branch": "devlab/task-42-fix-ble",
  "worktree_path": "~/.devlab/worktrees/project/task-42-fix-ble/",
  "selected_node": "local",
  "agent_assignments": ["manual-handoff"],
  "tools_used": ["shell", "git", "filesystem"],
  "files_changed": [
    "src/graph/renderer.ts",
    "tests/graph/renderer.test.ts"
  ],
  "commands_run": [
    "npm test",
    "npm run lint"
  ],
  "tests_run": [
    {
      "command": "npm test",
      "status": "passed",
      "duration_ms": 5000,
      "output_summary": "33 passed"
    }
  ],
  "approvals_requested": [],
  "approvals_granted": [],
  "fallbacks_used": [],
  "failures_encountered": [],
  "final_status": "success",
  "summary_of_changes": "Fixed BLE graph rendering when data is sparse. Added edge case handling for empty datasets.",
  "known_risks": "Behavior change may affect mobile performance on older devices; recommend testing on target devices.",
  "follow_up_notes": "Consider adding perf regression test for sparse BLE data."
}
```

## Storage

Runtime execution records should live **outside the project repo by default**.

Suggested location:

```
~/.devlab/tasks/
~/.devlab/logs/
~/.devlab/approvals/
```

Project-local `.devlab/` runtime state can exist if useful, but should not be the default for existing projects.

## Quality Gates

Quality gates are **automated checks** that must pass for success.

### Definition

Quality gate = a check that produces pass/fail and blocks task success if it fails.

Examples:
- unit tests (npm test)
- linter (npm run lint)
- type check (tsc --noEmit)
- build (npm run build)

### Quality Gate Requirements

For success, DevLab should verify:

1. **diff exists** when implementation was expected
2. **changed files** are in allowed scope (not .env, not outside project)
3. **forbidden paths** not changed (generated files, vendor, etc.)
4. **required checks pass** (test, lint, build, typecheck if configured)
5. **no obvious secret leakage** (tokens, keys in diff)
6. **execution record written** (for accountability)

### Quality Gate Failure

If a quality gate fails:

- Task status = `failed` or `blocked`
- DevLab reports which gate failed
- Optional: ask runner to retry or fix
- Record failure in execution record

## Failure Taxonomy

When a task fails, classify it:

```
agent_rate_limited          — runner ran out of API quota
agent_auth_failed           — runner auth expired or invalid
runner_failed               — runner crashed or errored
tests_failed                — test quality gate failed
build_failed                — build quality gate failed
lint_failed                 — lint quality gate failed
typecheck_failed            — typecheck quality gate failed
missing_capability          — runner lacks required capability
dirty_worktree              — repo was dirty, refused to start
merge_conflict              — git merge conflict
approval_required           — action blocked waiting for approval
user_cancelled              — user cancelled task
unsafe_action_blocked       — DevLab rejected unsafe action (e.g., rm -rf)
secret_redaction_required   — task tried to expose secrets
partial_success             — some goals met, some failed
unknown_failure             — don't know what happened
```

## Final Statuses

Possible final task statuses:

- **success** — all goals met, quality gates passed
- **success_with_warnings** — goals met, but warnings present (deprecated API use, etc.)
- **partial_success** — some goals met, some failed
- **blocked** — task blocked, waiting for user approval or external factor
- **failed** — task attempt failed (runner error, test failure, etc.)
- **cancelled** — user cancelled the task

## Execution Record Writing

After each task, DevLab should write:

```
~/.devlab/tasks/<task-id>/
  task-packet.json           (the task)
  context-bundle.json        (or .md, the context sent to runner)
  execution-record.json      (the full record, above)
  summary.md                 (human-readable summary)
  optional: raw-log.txt      (full runner output, if requested)
```

Example `summary.md`:

```markdown
# Task 42: Fix BLE Graph Bug

**Status**: Success

**Duration**: 15m 30s

## Changes
- src/graph/renderer.ts (12 line changes)
- tests/graph/renderer.test.ts (5 line changes)

## Checks
- ✅ tests passed (33 passed)
- ✅ lint passed
- ✅ no secrets leaked

## Known Risks
- Behavior change may affect mobile performance on older devices

## Recommended Next Steps
- Test on target devices
- Add performance regression test
- Deploy to staging before production
```

## v0.1 Execution Record

For v0.1:

1. Create task-id (random or sequential)
2. Create ~/.devlab/tasks/<task-id>/ directory
3. Write task-packet.json (the task)
4. Write context-bundle.json/.md (what was sent to runner)
5. After runner completes, write execution-record.json (full record)
6. Write summary.md (human summary)
7. Optionally: save raw runner log for debugging
8. Show summary to user (final_status, files_changed, checks, risks, next steps)

See [../versions/v0.1/implementation-plan.md](../versions/v0.1/implementation-plan.md) for implementation order.
