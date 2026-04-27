# v0.1

## Goal

Create a **usable single-project CLI foundation** that can:

- ✅ initialize DevLab setup and check local capabilities
- ✅ create task packets from natural-language input
- ✅ create isolated branches and worktrees
- ✅ build context bundles (project + task context)
- ✅ use a runner (manual handoff or one additional runner if stable)
- ✅ run configured checks (tests, lint, build, typecheck)
- ✅ save execution records
- ✅ summarize diff/results and known risks

## What v0.1 Is

A **Node/TypeScript CLI** that handles the basic task loop:

```
User: devlab task "Fix the BLE graph bug"

DevLab:
1. creates task packet
2. reads project adapter
3. creates branch + worktree
4. builds context bundle
5. sends to runner (manual handoff)
6. runs checks
7. saves execution record
8. shows summary
```

## Primary Commands

- `devlab init` — initialize project adapter
- `devlab doctor` — check local capabilities
- `devlab task "..."` — create and run a task

## Key Characteristics

- **Single project** — DevLab is attached to one repo
- **Manual handoff first** — user copy-pastes prompt into Copilot/Claude/Codex
- **No smart routing** — deterministic rules (low-risk=one-shot, high-risk=interactive)
- **No local manager** — rules are simple enough
- **Isolated worktrees** — every task gets a branch/worktree
- **Basic checks** — if `.dev/project.json` defines test/lint/build/typecheck commands, run them
- **Recorded** — execution records saved to ~/.devlab/tasks/
- **No secrets** — redact .env, keys, credentials before passing to runner
- **No multi-agent** — only one runner at a time

## Next Steps

Start with implementation: see [implementation-plan.md](implementation-plan.md), [scope.md](scope.md), [acceptance-criteria.md](acceptance-criteria.md)
