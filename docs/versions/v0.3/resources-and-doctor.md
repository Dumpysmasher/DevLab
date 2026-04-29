# v0.3 Resources and Doctor

## Required Concepts

### Resource

A resource is any declared thing DevLab may use or validate.

Resource types:

- execution-node
- model-node
- model-runtime
- remote-agent
- tool-runtime
- manual-runner

### Node

A node is a machine/runtime environment with declared capabilities.

Node fields should include:

- `id`
- `displayName`
- `kind`
- `os`
- `connection`
- `capabilities`
- `workspaceAccess`
- `limitations`
- `status`
- `lastValidatedAt`

Node kinds:

- local
- ssh
- http-only
- manual
- unknown

### Execution Node

An execution node is a node allowed to perform repo and tool actions.

Execution node capabilities may include:

- git
- shell
- filesystem
- node
- python
- docker
- worktree
- test-runner
- build-runner
- vivado
- android-emulator

### Model Runtime

A model runtime is an inference-capable backend.

Examples:

- Ollama endpoint
- LM Studio endpoint
- llama.cpp server
- OpenAI-compatible local server
- Codex
- Claude Code
- Copilot surface
- manual handoff

Model runtime fields should include:

- `id`
- `displayName`
- `provider`
- `runtime`
- `model`
- `endpoint`
- `endpointNode`
- `capabilities`
- `costTier`
- `marginalCost`
- `allowedRiskLevels`
- `hasWorkspaceAccess`
- `hasToolAccess`
- `degradedAllowed`
- `status`
- `lastValidatedAt`

### Workspace

A workspace is a repo or worktree path on an execution node.

Workspace fields should include:

- `nodeId`
- `repoRoot`
- `worktreeRoot`
- `projectName`
- `gitAvailable`
- `writable`
- `lastValidatedAt`

## Required Configuration

v0.3 should introduce a local config file outside the repo:

`~/.devlab/config/resources.local.json`

This file stores personal machine and runtime information and must not be committed to project repos.

Example:

```json
{
  "version": "0.3",
  "nodes": [
    {
      "id": "kai-dev-box",
      "displayName": "Kai Windows Dev Box",
      "kind": "local",
      "os": ["windows"],
      "connection": {
        "type": "local"
      },
      "capabilities": ["git", "shell", "node", "worktree"],
      "workspaceAccess": true
    },
    {
      "id": "kai-gpu-box",
      "displayName": "Kai GPU Model Box",
      "kind": "model-node",
      "connection": {
        "type": "ssh",
        "host": "DESKTOP-LUANRLT",
        "user": "Kai"
      },
      "capabilities": ["gpu", "local-llm", "ollama"],
      "workspaceAccess": false
    }
  ],
  "modelRuntimes": [
    {
      "id": "qwen25-coder-7b",
      "displayName": "Qwen2.5 Coder 7B",
      "provider": "ollama",
      "runtime": "ollama",
      "model": "qwen2.5-coder:7b",
      "endpoint": {
        "type": "http",
        "baseUrl": "http://localhost:11434"
      },
      "endpointNode": "kai-gpu-box",
      "capabilities": [
        "summarization",
        "basic-code",
        "json-output",
        "test-agent"
      ],
      "costTier": "local",
      "marginalCost": "none",
      "allowedRiskLevels": ["low", "medium-low"],
      "hasWorkspaceAccess": false,
      "hasToolAccess": false,
      "degradedAllowed": true
    }
  ]
}
```

Project adapters remain separate and continue to live in repo files such as `AGENTS.md`, `.dev/project.json`, `.dev/commands.md`, and `.dev/agent-overrides.md`.

## Required CLI Surfaces

v0.3 should introduce resource and environment commands.

- `devlab resources list`
- `devlab resources add`
- `devlab resources doctor`
- `devlab resources status`
- `devlab resources remove`
- `devlab resources show <id>`
- `devlab nodes list`
- `devlab nodes doctor`
- `devlab nodes status`
- `devlab agents doctor`
- `devlab agents status`
- `devlab doctor`

## Interactive Resource Wizard

`devlab resources add` should be an interactive CLI wizard.

It should support adding:

- execution node
- model node
- model runtime
- remote coding agent
- manual runner

Example flow:

```txt
What are you adding?
A. Execution node
B. Model runtime
C. Remote coding agent
D. Manual runner

Resource name:
> qwen-gpu-box

Connection type:
A. local
B. ssh
C. http endpoint
D. manual

Does this resource have repo/workspace access?
A. yes
B. no

Does this resource provide model inference?
A. yes
B. no

Runtime type:
A. Ollama-compatible
B. OpenAI-compatible
C. Claude/Codex/Copilot
D. Manual

Endpoint:
> http://localhost:11434

Model:
> qwen2.5-coder:7b

Run doctor now?
A. yes
B. no
```

The wizard should write to local config only.

## Discovery and Validation Model

v0.3 discovery is limited to declared resources.

Algorithm:

1. Load local resource config.
2. Load project adapter.
3. Build expected environment graph.
4. Probe declared nodes.
5. Probe declared model runtimes.
6. Probe declared tools.
7. Run tiny model or runtime smoke tests when allowed.
8. Mark capabilities as validated, degraded, unavailable, missing, or unknown.
9. Save resource status.
10. Expose validated status to the router.

## Resource States

Resources may have these states:

- available
- unavailable
- offline
- degraded
- missing
- needs-start
- auth-failed
- rate-limited
- workspace-missing
- tool-missing
- model-missing
- unknown

## Doctor Behavior

`devlab doctor` should include v0.3 resource validation in addition to existing project checks.

Doctor output should be grouped like this:

```txt
Project
  ✓ repo root found
  ✓ project adapter found
  ✓ test command configured

Nodes
  ✓ kai-dev-box available
  ! kai-gpu-box reachable over SSH but Ollama not running

Model runtimes
  ✓ qwen25-coder-7b configured
  ! endpoint unavailable: connection refused
  Suggested action: start Ollama or check tunnel

Agents
  ✓ manual runner available
  ✓ claude-code authenticated
  ! codex rate-limit unknown
```

Doctor must not automatically start services unless explicitly requested by a later flag.

## Model Runtime Validation

For Ollama-compatible runtimes, doctor should check:

- HTTP endpoint reachable
- `/api/tags` reachable
- expected model appears in tags
- tiny inference request succeeds
- response can be parsed
- optional JSON-output smoke test succeeds

If the service is not running but the node is reachable, status should effectively communicate:

- node reachable
- service needs-start
- agent unavailable

## No Silent Auto-Discovery

v0.3 must not silently register auto-discovered resources.

If later helper logic notices a possible endpoint, it may only suggest:

```txt
Possible Ollama endpoint found at ...
Run devlab resources add to register it.
```

Auto-discovered resources must not be used for task execution until explicitly configured.