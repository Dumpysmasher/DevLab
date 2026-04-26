# High-Risk Task Workflow

Workflow for high-risk actions.

## High-Risk Examples

- schema migrations
- secrets/config changes
- production deployment
- destructive operations (repo-wide delete, reset DB)
- large architecture changes
- paid resource changes
- protected branch merge

## Flow

```
1. DevLab identifies high-risk action (from task or runner output)
2. DevLab pauses execution
3. DevLab presents action-specific approval block
4. User approves, rejects, or modifies request
5. DevLab records approval
6. If approved: proceed within approved scope
7. If rejected: task blocked
8. If modified: retry with user-provided modifications
```

## Approval Block

When approval needed, DevLab displays:

### Example: Schema Migration

```markdown
## Approval Required: Schema Change

### Action
Add column `last_login` to users table.
Backfill with current timestamp.
Add index on `last_login`.

### Target
Production database (postgres01.prod)

### Risk
- Table lock during migration (~10-30s downtime possible)
- Data loss if rollback fails
- Requires coordination with ops
- Tests may break if last_login is assumed NULL elsewhere

### Rollback
1. `ALTER TABLE users DROP COLUMN last_login;`
2. Redeploy previous version
3. Clear cache and restart services

### Recommendation
Approve if:
- You've reviewed the migration script
- Ops has approved and scheduled off-peak window
- All dependent code has been tested
- Rollback plan has been rehearsed

Current time: business hours (high traffic).
Consider waiting for off-peak (midnight UTC).

### Choices
A. Approve (proceed immediately)
B. Reject (cancel this task)
C. Modify (provide revised approach)
D. Wait (defer to off-peak window)
```

## Approval Components

- **Action** — Exactly what will happen
- **Target** — Where it will happen (prod? which service?)
- **Risk** — Why approval is needed; what could go wrong
- **Rollback** — How to undo it (if possible)
- **Recommendation** — DevLab's suggestion + conditions
- **Choices** — approve, reject, modify, or defer

## Approval Recording

DevLab saves to:

```
~/.devlab/approvals/<task-id>-approval.json
```

Includes:
- What was approved
- When
- Who approved (username/environment)
- Any modifications to the request
- Outcome (executed, rollback, etc.)

## Execution After Approval

If approved, DevLab:

1. Proceeds **only within approved scope**
2. Runs quality gates (tests, lint, etc.)
3. If gates fail: task fails (even if approved)
4. Records all steps

## Scenarios

### Scenario 1: Approved

```
User approves schema migration.
DevLab runs migration in worktree.
Tests pass.
Changes recorded.
Task succeeds.
```

### Scenario 2: Rejected

```
User rejects production deploy.
DevLab stops execution.
Task marked blocked/rejected.
No changes applied.
User can retry later.
```

### Scenario 3: Modified

```
User modifies approval: "Run migration only on staging first."
DevLab adjusts task: run migration on staging DB instead of prod.
Migration runs on staging.
Task succeeds on staging.
User can approve prod migration later.
```

### Scenario 4: Deferred

```
User defers deployment: "Schedule for off-peak (midnight UTC)."
DevLab saves deferred approval.
Task blocked until reschedule.
User can resume/reschedule later.
```

## Best Practices

- **Be specific**: approval block should be crystal clear what will happen
- **Offer conditions**: give user criteria for safe approval
- **Provide rollback**: if possible, explain how to undo
- **Record everything**: for audit and learning
- **Use sparingly**: over-approvals lead to fatigue (only for real risks)
