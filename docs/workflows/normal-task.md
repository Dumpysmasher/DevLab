# Normal Task Workflow

Workflow for standard implementation tasks.

## Example

```
devlab task "Fix the login bug"
```

## Flow

```
 1. User runs DevLab from active repo
 2. User gives natural-language task
 3. DevLab builds task packet
 4. DevLab reads project adapter and AGENTS.md
 5. Deterministic router classifies task (low-risk, simple)
 6. Guardrail validator checks policy
 7. DevLab creates task branch/worktree
 8. Runner performs work (manual handoff or automated)
 9. DevLab runs tests/checks
10. If failures occur, retry/fallback/escalate
11. Optional: reviewer pass inspects diff if needed
12. DevLab writes execution record
13. DevLab summarizes changes, tests, risks, and next steps
14. Optional: DevLab opens PR if GitHub integration available and approved
```

## Decision Points

### Step 5: Risk Classification

DevLab classifies as low-risk if:
- task doesn't mention secrets, prod, deploy, schema, destructive ops
- task seems focused on one feature
- project adapter doesn't flag as high-risk

Otherwise: medium or high-risk.

### Step 8: Runner Choice

For low-risk tasks: **manual handoff** or cheap runner (local model, Gemini)

For medium-risk: **manual handoff** or Codex/Claude

For high-risk: **blocked** until approval

### Step 9: Quality Gates

If .dev/project.json lists checks (test, lint, build, typecheck):

- Run checks in worktree
- Report pass/fail
- If any fails: show failures, ask to retry or escalate

### Step 12: Execution Record

Write to ~/.devlab/tasks/<task-id>/:

- task-packet.json
- context-bundle.json
- execution-record.json (final_status, files_changed, checks run, etc.)
- summary.md

### Step 13: Summary

Show user:

```
✅ Task complete

Files changed:
  - src/auth/login.ts (12 lines)
  - tests/auth/login.test.ts (5 lines)

Checks:
  - tests: ✅ passed (45 passed)
  - lint: ✅ passed
  - build: ✅ passed

Known risks:
  - Login flow changed; test on mobile devices

Next steps:
  1. Review the branch: devlab/task-1-fix-login
  2. Test manually in staging
  3. Deploy to production when ready
```

## Outcome

- Task branch created and ready for review
- Changes isolated in worktree
- Execution record saved
- User can merge, modify, or discard branch

See [normal-task.md](normal-task.md) for implementation details when coding the workflow.
