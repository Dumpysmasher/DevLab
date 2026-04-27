# v0.1 Acceptance Criteria

v0.1 is acceptable when:

## CLI Commands

- [ ] `devlab init` works
  - Can create adapter files (AGENTS.md, .dev/)
  - Or suggests where files should go
  - Asks before overwriting on existing projects
  
- [ ] `devlab doctor` works
  - Checks git, node/npm, basic capabilities
  - Reports findings clearly
  
- [ ] `devlab task "..."` works
  - Creates task packet
  - Creates branch + worktree
  - Builds context bundle
  - Generates handoff prompt
  - Records runner output
  - Runs checks
  - Saves execution record
  - Shows summary
  
- [ ] `devlab status` works
  - Shows current task or "no active task"

## Core Features

- [ ] Task packets are created correctly
  - Structured representation of task
  - Risk/complexity classified
  - Stored as JSON
  
- [ ] Work isolation works
  - Branch created (devlab/task-id-slug)
  - Worktree created (~/.devlab/worktrees/...)
  - Active worktree during execution
  - No changes to main working tree
  
- [ ] Context bundles are built and passed
  - Include task packet
  - Include .dev/ files, AGENTS.md
  - Include git status, branch name
  - Include file tree summary
  - Include git diff (summarized if large)
  - Include recent execution records
  - Redact .env, keys, credentials
  
- [ ] Manual handoff runner works
  - Generates complete prompt
  - Shows to user with clear instructions
  - Accepts pasted result
  - Records output
  
- [ ] Checks run
  - If `.dev/project.json` lists test/lint/build/typecheck, they can be run
  - Pass/fail status captured
  - Results shown to user
  
- [ ] Execution records saved
  - ~/.devlab/tasks/<task-id>/task-packet.json
  - ~/.devlab/tasks/<task-id>/context-bundle.json
  - ~/.devlab/tasks/<task-id>/execution-record.json
  - ~/.devlab/tasks/<task-id>/summary.md
  - Contains: task_id, files_changed, commands_run, final_status, risks, etc.

## Quality Standards

- [ ] No crashes on normal usage
- [ ] Clear error messages when things go wrong
- [ ] No modification of user's active working tree
- [ ] Secrets properly redacted (no .env in context, etc.)
- [ ] All operations recorded for audit
- [ ] Code compiles and tests pass

## Success Scenario

A developer should be able to:

```
$ cd my-project
$ devlab task "Fix the login bug"

→ DevLab creates branch, worktree, gathers context
→ DevLab shows prompt and instructions
→ Developer pastes prompt into Claude / Copilot / Codex
→ Gets result, pastes back
→ DevLab checks: tests ✅, lint ✅, build ✅
→ DevLab saves record: files changed, checks passed, known risks
→ DevLab shows summary: what changed, what checks passed, suggested next steps

$ git log --oneline devlab/task-1-fix-login
<commit on task branch>

$ cat ~/.devlab/tasks/task-1/summary.md
# Task 1: Fix the login bug

Status: Success
...
```

## Not Required for v0.1

- Automated agent runners (manual handoff only)
- GitHub PR creation
- Production deployment
- Multiple simultaneous tasks
- Cost-aware routing
- Health checks
- Cloud nodes
- Schema migrations (support in policy, not automation)

See [deferred.md](deferred.md) for full deferred list.
