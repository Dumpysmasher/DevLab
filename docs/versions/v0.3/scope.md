# v0.3 Scope: Declared Environment Validation and Policy-Checked Routing

## Purpose

v0.3 is the first version where DevLab becomes meaningfully environment-aware and policy-aware.

v0.1 proved the basic task/worktree/execution-record flow.

v0.2 introduced agent registry, cost-aware routing metadata, agent health checks, and the ability to represent local/private model runtimes as optional agent backends.

v0.3 adds the missing middle layer:

- declared environment resources
- node profiles
- model runtime location independence
- execution-node vs model-runtime separation
- doctor validation for declared resources
- routing manager proposals
- deterministic guardrail validation
- fallback routing
- execution records that show why a route was selected

## Product Definition

DevLab remains a personal agentic software development environment.

It works on one active project at a time and routes development tasks to the best available combination of:

- agent runtime
- assigned role
- execution node
- tool access
- project context
- approval policy

v0.3 introduces a formal distinction between:

- Agent runtime: a model/provider/surface capable of producing reasoning or code.
- Role: a temporary responsibility assigned for a specific task.
- Node: a machine/runtime environment with declared capabilities.
- Execution node: the node where repo operations, shell commands, tests, builds, and file edits happen.
- Model runtime: the inference endpoint or agent surface that produces model output.
- Workspace: a repo/worktree path available on a specific execution node.

v0.3 must not collapse these into one concept.

## Core Outcome

By the end of v0.3, the user must be able to:

- register local environment resources without hand-editing JSON as the only path
- declare a development or execution node
- declare a model runtime endpoint, including one on a different machine
- run doctor validation against declared nodes and model runtimes
- see whether each resource is available, degraded, missing, stopped, or unreachable
- route a task using validated resource capabilities
- produce a structured routing proposal
- validate that proposal against deterministic guardrails
- prevent unsafe or impossible routes
- record selected execution node, selected model runtime, selected agent, validation result, and fallback chain
- run private/local model tests without requiring remote token spend
- continue using DevLab even when no local model runtime is available

## Required Scope

v0.3 must include:

- resource profile schema
- node profile schema
- model runtime profile schema
- role/runtime separation
- execution-node/model-runtime separation
- workspace-access tracking
- tool-access tracking
- declared-resource loading from local config
- interactive CLI wizard for resource registration
- doctor validation for declared resources
- model endpoint validation
- Ollama-compatible endpoint validation
- local/private model smoke test
- routing manager proposal object
- deterministic guardrail validator
- fallback routing policy
- routing decision records
- resource status records
- updated execution records
- support for model runtimes that do not have repo access
- support for execution nodes that do not have local inference
- explicit degraded and unavailable states
- opt-in remote-provider smoke tests
- local model/private model tests as a normal low-cost test path

## Locked Design Principles

### Declared Before Discovered

v0.3 discovery is declared-resource discovery.

DevLab should not start by scanning networks. It should load known resources from local config, then actively validate them.

Good:

User declares `qwen-gpu-box`.
DevLab checks whether it is reachable.

Bad:

DevLab scans random network addresses and silently adds model endpoints.

### Validate, Do Not Own

DevLab does not own the user's infrastructure.

DevLab may validate:

- whether a node is reachable
- whether a model endpoint responds
- whether a tool exists
- whether a model is installed
- whether a workspace path exists
- whether a tiny test request succeeds

DevLab must not assume ownership over machine setup, installation, drivers, network exposure, account lifecycle, or model files.

### Runtime and Role Are Separate

An agent runtime is not a role.

A local model may be a summarizer, implementer, reviewer, manager, or test agent if its capabilities and risk allowance permit it.

A manager role may be performed by deterministic rules, a local model, a remote model, manual selection, or a hybrid.

v0.3 must not hardcode:

- local model = manager
- manager = local model
- remote model = implementer
- strongest model = reviewer

### Execution Location and Inference Location Are Separate

DevLab must not assume that the model runs on the same machine where development happens.

### Guardrails Are Authoritative

The routing manager proposes.

The guardrail validator decides whether the proposal is allowed.

No model output may directly authorize high-risk actions.

## Implementation Boundary for Coding Agents

A coding agent may decide file structure, module names, schema style, exact equivalent CLI command names, test organization, doctor output formatting, and resource validation internals.

A coding agent may not change:

- runtime/role separation
- execution-node/model-runtime separation
- declared-before-discovered rule
- guardrail validator authority
- local/private model as optional infrastructure
- no silent trust of discovered resources
- no high-risk action without approval
- resource config outside project repo
- execution records must include routing/validation details
- DevLab must work without a local/private model