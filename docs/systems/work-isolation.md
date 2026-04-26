# Work Isolation

## Default Isolation

DevLab should use **Git worktree + branch isolation by default**.

Normal task execution:

1. Create task branch
2. Create isolated worktree
3. Run agents/tools in worktree
4. Run tests/checks
5. Produce diff/summary/execution record

This ensures:
- user's active working tree is never modified
- work can be reviewed before merging
- multiple tasks can be in-flight simultaneously
- cleanup is easy (delete branch/worktree)

## Future High-Risk Isolation

For high-risk or more autonomous execution, DevLab can later use:

- containerized sandbox
- disposable VM/cloud sandbox
- restricted filesystem view
- read-only project snapshot

For v0.1: branch/worktree only.

## Worktree Naming

Suggested worktree naming:

```
~/.devlab/worktrees/<project-name>/<task-id>-<short-slug>/
```

Example:

```
~/.devlab/worktrees/devlab-cli/task-42-fix-ble-graph/
```

Rationale:
- organized by project
- task-id for uniqueness
- slug for human readability
- outside project repo (clean separation)

## Branch Naming

Suggested branch naming:

```
devlab/<task-id>-<short-slug>
```

Example:

```
devlab/task-42-fix-ble-graph
```

Rationale:
- `devlab/` prefix distinguishes DevLab branches
- task-id for traceability
- slug for readability

## Creation and Cleanup

### Create Worktree

```bash
git worktree add -b devlab/task-42-fix-ble-graph ~/.devlab/worktrees/project/task-42-fix-ble-graph
cd ~/.devlab/worktrees/project/task-42-fix-ble-graph
```

### Cleanup

After task is complete:

```bash
cd <original-repo>
git worktree remove ~/.devlab/worktrees/project/task-42-fix-ble-graph
git branch -D devlab/task-42-fix-ble-graph
```

## Dirty Working Tree

If the repo is dirty when starting a task:

- **Warn** the user (unsaved changes)
- **Optionally refuse** unless user passes `--allow-dirty`
- **Or automatically stash** if safe to do so

This prevents accidental loss of work.

## v0.1 Work Isolation

For v0.1:

1. Check if repo is dirty → warn or refuse
2. Generate task-id (random or incremental)
3. Generate slug from task title
4. Create branch and worktree as above
5. Run task in worktree
6. After task, leave branch/worktree in place (user can review, merge, or delete)
7. Later: add `devlab clean` command to remove old worktrees
