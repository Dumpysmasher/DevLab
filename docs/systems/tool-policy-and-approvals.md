# Tool Policy and Approvals

## Tool Risk Tiers

DevLab uses **risk-tiered tool access**.

### Low-Risk Tools (Auto-Allowed)

Normally auto-allowed without approval:

- repo read (list files, read content)
- file search (grep, find, semantic search)
- git status
- git diff
- read docs
- run lint/test/build/typecheck commands
- read package metadata
- local log summarization

### Medium-Risk Tools (Auto-Allowed in Approved Worktree)

Usually auto-allowed inside approved task/worktree:

- file write in worktree (create/edit/delete)
- branch creation
- worktree creation
- package install (npm, pip, etc.)
- local database read (query, inspect schema)
- non-production command execution
- formatting commands

### High-Risk Tools (Approval Required)

Require explicit user approval:

- secret access (read .env, credentials, tokens)
- production deployment
- cloud billing/resource changes
- database writes/migrations
- destructive file operations (whole-repo delete, etc.)
- merge to protected branches
- credential/token changes
- external communication on user's behalf
- schema migrations
- large dependency upgrades
- system-wide configuration changes

## Tool Access Model

Agents can use most allowed tools automatically based on task mode and risk level.

**Highest-risk tools require explicit approval.**

### Example: Schema Migration

Schema migrations are high-risk because:
- they can break the application
- they can lose data
- they require careful review
- they may require coordination with ops

DevLab flow:
1. Runner identifies a schema migration
2. DevLab pauses execution
3. DevLab displays approval gate
4. User reviews and approves or rejects
5. If approved, runner proceeds
6. DevLab records approval and outcome

## Approval Model

Approvals are **action-specific**.

### Approval Block Format

When approval is needed, DevLab presents:

```md
## Approval Required: Schema Migration

### Action
Create new column `last_login` in `users` table, set default to NOW(), backfill existing rows.

### Target
Production database (postgres01.prod)

### Risk
- downtime if migration locks table > 30s (high traffic period)
- data loss if rollback is not tested
- requires ops coordination

### Rollback
1. `ALTER TABLE users DROP COLUMN last_login;`
2. Redeploy previous version
3. Verify ops dashboard

### Recommendation
Approve this migration if:
- ops has confirmed lock-free migration strategy
- you've reviewed the backfill query
- you're ready for ~30s potential downtime

If high-traffic period, ask ops for off-peak window.

### Choices
A. Approve
B. Reject
C. Modify (provide new instructions)
```

### Approval Components

- **Action** — What DevLab wants to do
- **Target** — Where it will happen
- **Risk** — Why approval is needed, what could go wrong
- **Rollback** — How to undo it, if applicable
- **Recommendation** — DevLab's suggestion + conditions for approval
- **Choices** — Approve, Reject, or Modify

## Secret Policy

### Never Pass Secrets to Agents by Default

Before anything is sent to a runner:

- Block obvious sensitive files:
  - `.env`
  - `.env.*`
  - `*.pem`
  - `*.key`
  - `id_rsa`
  - `credentials.json`
  - `secrets.*`

- Redact common token patterns in logs:
  - `Bearer <token>`
  - `API_KEY=<value>`
  - `aws_secret_access_key`
  - etc.

- Report what was redacted:
  - include `redactions_applied` in context bundle
  - tell runner "X files redacted; see context_bundle.redactions_applied"

### Never Modify Credentials Without Approval

Actions like:
- writing to `.env`
- modifying `.aws/credentials`
- updating `secrets.json`

require explicit approval (high-risk tool).

### Environment Variables

Environment variables that look like secrets:
- `*_TOKEN`
- `*_KEY`
- `*_SECRET`
- `AWS_*`
- `GITHUB_*`
- etc.

should not be logged or passed to agents unless necessary.

## Approval Gates vs Quality Gates

**Approval gates** = user permission (approval model above)

**Quality gates** = automated checks (tests, lint, build, etc.)

They are distinct:

- Approval gates block action until user approves
- Quality gates run after action and report pass/fail
- A task can pass quality gates but still need approval to merge
- A task can be approved but fail quality gates

Example:

```
Task runs → Quality gates pass (tests, lint) → Approval required (schema change) → User approves → Can merge
```

vs

```
Task runs → Quality gates FAIL (tests failed) → Task blocked regardless of approval
```

## v0.1 Tool Policy

For v0.1:

1. Implement **secret redaction** (block .env, keys, credentials.json, patterns)
2. Implement **approval gates for high-risk actions** (secrets, prod deploy, schema)
3. Implement **quality gates** (tests, lint, build if configured)
4. For most medium-risk tools in worktree: auto-allow
5. Ask before high-risk tool use

See [execution-records.md](execution-records.md) for quality gate details.
