# DevLab v0.2 Requirements: Agent Registry and Basic Routing

## Status

Provisional, but implementation-ready.

v0.2 builds on v0.1 by adding DevLab’s first real agent-selection layer. The goal is not full multi-agent orchestration yet. The goal is for DevLab to know which agents exist, what they are good at, what they cost, whether they are currently usable, and how to route a task to one of them.

v0.2 should still be CLI-first, local-first, single-project, and worktree-based.

---

## 1. v0.2 Goal

v0.2 adds an agent registry and deterministic routing system.

By the end of v0.2, DevLab should be able to:

```txt
Read configured agents.
Check basic agent availability.
Choose an agent for a task using simple routing rules.
Respect manual agent overrides.
Generate a handoff prompt for the selected agent.
Persist the routing decision in the task/execution record.
Surface agent status through CLI commands.
```

The user should be able to run something like:

devlab task "change the printed message"

and DevLab should select an appropriate agent automatically.

The user should also be able to force an agent:

devlab task --agent claude-code "change the printed message"

If the override is invalid, DevLab should fail clearly:

Unknown agent override: does-not-exist.
Valid agent IDs: codex, claude-code, copilot