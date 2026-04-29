# DevLab

A personal agentic software development environment.

## What is DevLab?

DevLab is not a project manager. It is a development companion that attaches to one active project at a time and helps you turn development tasks into structured work.

Given a task like:

```
devlab task "Fix the BLE graph bug and refactor the parser"
```

DevLab will:

1. **Understand** your project (read adapter files, AGENTS.md, project structure)
2. **Organize** your task into a structured packet
3. **Isolate** work in a branch/worktree
4. **Build context** for execution (project facts, architecture notes, relevant docs)
5. **Route** the work to an execution provider (manual handoff, runner, agent)
6. **Check** work with configured tests/lint/build commands
7. **Record** what happened (execution records, diff summaries, risks)
8. **Summarize** results and next steps

DevLab feels like an upgraded personal version of Codex, Claude Code, GitHub Copilot, local models, and development tooling working together under one consistent policy and workflow.

## Key Properties

- **One project at a time**: attaches to active repo/workspace
- **Task-driven**: natural language tasks → structured task packets
- **Agentic but bounded**: highly automated, user controls key decisions
- **Capability-based**: routes work based on what you need, not hardcoded providers
- **Work isolation**: creates branches/worktrees by default
- **Approval-gated**: asks for approval on risky actions
- **Recorded**: saves execution records for accountability and review
- **Local-first**: runs locally where practical; uses cloud tools when they fit

## Documentation

- **[docs/northstar/](docs/northstar/)** — Identity and principles (stable)
- **[docs/systems/](docs/systems/)** — Durable system architecture and specs (evolves with implementation)
- **[docs/versions/](docs/versions/)** — Version-specific implementation plans (v0.1, v0.2, etc.)
- **[docs/workflows/](docs/workflows/)** — Behavioral flows for common task types
- **[schemas/](schemas/)** — JSON schemas for task packets, context, records, etc.
- **[templates/](templates/)** — Project adapter templates and examples

## Getting Started with Development

Start here:

1. Read [docs/northstar/README.md](docs/northstar/README.md) for identity and principles
2. Read [docs/systems/runner-contract.md](docs/systems/runner-contract.md) for how DevLab talks to runners
3. Read [docs/systems/context-bundle.md](docs/systems/context-bundle.md) for context packaging
4. Read [docs/versions/v0.1/README.md](docs/versions/v0.1/README.md) for v0.1 scope and plan

Then see [docs/systems/work-isolation.md](docs/systems/work-isolation.md), [docs/systems/tool-policy-and-approvals.md](docs/systems/tool-policy-and-approvals.md), and [docs/systems/execution-records.md](docs/systems/execution-records.md).

## Structure

```
devlab/
  README.md                          (this file)
  docs/
    README.md                        (docs index)
    northstar/                       (identity)
    systems/                         (durable architecture)
    versions/                        (implementation plans)
    workflows/                       (behavioral flows)
  schemas/                           (JSON schemas)
  templates/                         (project adapter templates)
  src/                               (CLI and runtime code - not yet)
```

## Non-Goals

DevLab should not become:
- a general project management app
- a portfolio tracker for all projects
- a replacement for Git
- a replacement for VS Code
- a cloud deployment platform by default
- a secret manager
- a fully autonomous production operator without explicit authorization
- a system that always uses the most expensive model
- a system that assumes one permanent machine setup

## Status

DevLab now includes a working v0.3 CLI foundation:
- project adapter loading
- task packet and worktree creation
- agent-centric routing with separate execution node selection
- declared resource graph loading from `~/.devlab/config/resources.local.json`
- doctor validation for nodes, model runtimes, provider services, harnesses, and agents
- manual handoff execution flow with updated v0.3 execution records
- local-execution-first quality gates and summaries

Use `devlab resources add`, `devlab resources list`, and `devlab doctor` to manage and validate the environment graph.
