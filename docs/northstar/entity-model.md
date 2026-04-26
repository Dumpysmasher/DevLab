# Entity Model

## DevLab

DevLab is the top-level agentic development ecosystem.

It is not only a repo, not only a CLI, and not only a set of prompts. It is the **orchestration system** that connects:
- tasks
- agents
- tools
- nodes
- policies
- project context

Northstar DevLab includes:
- CLI/chat control interface
- task packet system
- agent registry
- node registry
- tool registry
- cost/rate-limit model
- local manager
- routing policy
- guardrail validator
- project adapter reader
- worktree manager
- execution recorder
- approval system
- optional GitHub integration
- optional memory/search layer

## Active Project Context

The active project context is the repo/workspace DevLab is currently attached to.

DevLab should normally attach by being launched from inside the target repo:

```bash
cd path/to/project
devlab task "Fix the BLE graph bug"
```

Alternative attachment modes may include:
- `devlab --repo path/to/project`
- `devlab attach path/to/project`
- VS Code workspace attachment

The active project context includes:
- repo root
- git status
- project adapter
- AGENTS.md
- available commands
- known architecture docs
- current branch
- current task state

## Agent

**In user-facing language, an agent means a specific AI-powered provider/runtime instance.**

Examples:
- Codex agent
- Claude Code agent
- GitHub Copilot agent/surface
- Gemini CLI agent
- local model agent

DevLab should not define agent primarily as an abstract role. Roles are temporary responsibilities assigned to agents.

## Role

**A role is a temporary responsibility assigned to an agent for a task.**

Examples:
- architect
- implementer
- reviewer
- tester
- docs writer
- security reviewer
- embedded/FPGA specialist
- mobile specialist
- DevOps reviewer

Roles are fluid. The same agent may act as implementer in one task, reviewer in another, and architect in another.

## Tool

**A tool is an external capability an agent or DevLab can access.**

Examples:
- shell
- git
- filesystem
- MCP server
- test runner
- package manager
- database client
- browser/devtools
- GitHub API
- Docker
- Vivado
- Android emulator
- local model server

Tools are governed by risk tiers and approval rules.

## Node

**A node is a machine/runtime environment that participates in DevLab.**

A physical machine can exist outside DevLab. DevLab should not assume machines are permanent or exclusive to DevLab. Instead, a machine may be registered as a DevLab node with declared capabilities.

Node examples:
- Windows command node
- Linux build node
- GPU/mobile node
- future cloud GPU node
- future Mac node

## Capability

**A capability is a routing attribute used internally.**

Capabilities may belong to agents, tools, or nodes.

Examples:
- strong reasoning
- large context
- code editing
- shell execution
- repo search
- git worktree support
- docker
- cuda
- gpu
- android-emulator
- vivado
- local-llm
- cheap/free
- high-cost
- high-review-quality
