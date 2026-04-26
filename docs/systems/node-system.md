# Node System

## Node Abstraction

DevLab tracks nodes by **capabilities and roles**, not by permanent physical-machine identity.

A physical machine may be:
- added
- removed
- renamed
- repurposed

DevLab should care about **what the node can currently do**, not a fixed identity.

## Node Profiles

Each node should have a **self-declared profile**.

Example:

```json
{
  "node_id": "gpu-wsl2",
  "display_name": "Windows WSL2 GPU Machine",
  "os": ["windows", "wsl2-linux"],
  "capabilities": [
    "git",
    "shell",
    "docker",
    "cuda",
    "gpu",
    "android-emulator",
    "local-llm",
    "node",
    "python"
  ],
  "limitations": [
    "not always online",
    "limited VRAM"
  ]
}
```

## Doctor Validation

`devlab doctor` validates node capabilities.

Checks may include:

- git installed and working
- ssh available and configured
- docker reachable
- node/pnpm available and version check
- python/uv available and version check
- cuda visible (if GPU node)
- vivado installed (if FPGA node)
- android emulator available (if mobile node)
- agent CLIs installed/authenticated (codex, claude, etc.)
- local model server running (Ollama, etc.)
- project clone accessible (if remote node)

## Node Availability States

- **available** — node is ready, all checks pass
- **offline** — node is not reachable
- **busy** — node is in use (worktree busy, etc.)
- **degraded** — some capabilities missing or unreliable
- **unauthenticated** — credentials missing
- **missing-tools** — required tools not installed
- **unknown** — status not yet determined

DevLab checks node availability at task start and updates status after failures.

## Node Selection

DevLab chooses nodes based on **required capabilities**.

It only asks the user when node selection:
- fails (no node has required capabilities)
- is ambiguous (multiple nodes could work)
- creates risk (node is degraded, offline, etc.)

### Selection Examples

```
Docker/Linux task
  → Linux-capable node

Android task
  → Android/emulator-capable node

CUDA/local model task
  → GPU-capable node

Planning/docs task
  → any node (usually local)

Vivado/FPGA task
  → node with Vivado
```

For v0.1: assume local node only. Remote node selection comes in v0.2+.

## Remote Execution

Remote node execution should be **SSH-first**.

Future options:
- persistent worker daemon
- self-hosted runner
- cloud sandbox node

For v0.1: local only.

## Workspace Access Across Nodes

### Default Model

```
Each node keeps its own local clone.
Nodes sync through Git.
```

Rationale:
- Simpler than network-mounted folders
- Works across Windows/Linux
- Leverages Git (which we already use)

### Avoid

- Network-mounted folders across Windows/Linux unless necessary
- Assuming shared filesystems

### Fallback for Non-Git Projects

- file snapshot/copy workflow (future)
- node-local temp workspace with manual sync

For v0.1: assume Git repos only.
