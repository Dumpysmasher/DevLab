# DevLab v0.3 Requirements / Specification

## 1. Purpose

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

v0.3 should make it possible for DevLab to answer:

```txt
What machines/runtimes/tools are available?
Which ones are actually healthy right now?
Where can repo work happen?
Where can inference happen?
Which agent/runtime should handle this task?
Is that route allowed by policy?
What fallback should happen if the first choice fails?

v0.3 is not full autonomous development, not full infrastructure management, and not passive LAN-wide discovery.

2. Product Definition

DevLab remains a personal agentic software development environment.

It works on one active project at a time and routes development tasks to the best available combination of:

agent runtime
assigned role
execution node
tool access
project context
approval policy

v0.3 introduces a formal distinction between:

Agent runtime:
  A model/provider/surface capable of producing reasoning or code.
  Examples: Qwen via Ollama, Claude Code, Codex, Copilot, manual handoff.

Role:
  A temporary responsibility assigned for a specific task.
  Examples: manager, implementer, reviewer, tester, summarizer.

Node:
  A machine/runtime environment with declared capabilities.
  Examples: Windows dev box, GPU model box, Linux build box.

Execution node:
  The node where repo operations, shell commands, tests, builds, and file edits happen.

Model runtime:
  The inference endpoint or agent surface that produces model output.

Workspace:
  A repo/worktree path available on a specific execution node.

v0.3 must not collapse these into one concept.

3. Core v0.3 Outcome

By the end of v0.3, the user must be able to:

Register local environment resources without hand-editing JSON as the only path.
Declare a development/execution node.
Declare a model runtime endpoint, including one on a different machine.
Run doctor validation against declared nodes and model runtimes.
See whether each resource is available, degraded, missing, stopped, or unreachable.
Route a task using validated resource capabilities.
Produce a structured routing proposal.
Validate that proposal against deterministic guardrails.
Prevent unsafe or impossible routes.
Record selected execution node, selected model runtime, selected agent, validation result, and fallback chain.
Run private/local model tests without requiring remote token spend.
Continue using DevLab even when no local model runtime is available.
4. Required Scope

v0.3 must include:

resource profile schema
node profile schema
model runtime profile schema
role/runtime separation
execution-node/model-runtime separation
workspace-access tracking
tool-access tracking
declared-resource loading from local config
interactive CLI wizard for resource registration
doctor validation for declared resources
model endpoint validation
Ollama-compatible endpoint validation
local/private model smoke test
routing manager proposal object
deterministic guardrail validator
fallback routing policy
routing decision records
resource status records
updated execution records
support for model runtimes that do not have repo access
support for execution nodes that do not have local inference
explicit degraded/unavailable states
opt-in remote-provider smoke tests
local model/private model tests as a normal low-cost test path
5. Explicitly Out of Scope

v0.3 must not include:

full GUI resource manager
full TUI dashboard
automatic LAN/ZeroTier-wide scanning
silently trusting auto-discovered endpoints
automatic installation of Ollama, models, drivers, CUDA, or provider CLIs
automatic network/firewall configuration
automatic model server exposure
model fine-tuning
model weight management
secrets management beyond referencing existing auth/config
production deployment automation
cloud billing/resource changes
fully autonomous merge/deploy
long-running daemon architecture
full SSH remote execution for arbitrary tasks
broad MCP integration
generic tool-use agent loop for all models
assuming local model equals manager
assuming manager equals local model
assuming model runtime has filesystem or shell access
assuming model node has the repo checked out

v0.3 may include small helper commands and examples for personal setup, but those must remain outside core product requirements.

6. Design Principles Locked for v0.3
6.1 Declared Before Discovered

v0.3 discovery is declared-resource discovery.

DevLab should not start by scanning networks. It should load known resources from local config, then actively validate them.

Good:
User declares qwen-gpu-box.
DevLab checks whether it is reachable.

Bad:
DevLab scans random network addresses and silently adds model endpoints.
6.2 Validate, Do Not Own

DevLab does not own the user’s infrastructure.

DevLab may validate:

whether a node is reachable
whether a model endpoint responds
whether a tool exists
whether a model is installed
whether a workspace path exists
whether a tiny test request succeeds

DevLab must not assume ownership over:

machine setup
model installation
GPU drivers
VPN/ZeroTier config
firewall rules
model files
LAN exposure
account login/auth lifecycle
6.3 Runtime and Role Are Separate

An agent runtime is not a role.

A local model may be a summarizer, implementer, reviewer, manager, or test agent if its capabilities and risk allowance permit it.

A manager role may be performed by deterministic rules, a local model, a remote model, manual selection, or a hybrid.

v0.3 must not hardcode:

local model = manager
manager = local model
remote model = implementer
strongest model = reviewer
6.4 Execution Location and Inference Location Are Separate

DevLab must not assume that the model runs on the same machine where development happens.

Examples:

DevLab CLI on laptop -> calls Qwen on GPU desktop
Windows dev box -> runs tests locally but calls remote Ollama over ZeroTier
Model node -> has Ollama but no repo checkout
Execution node -> has repo and shell but no GPU
6.5 Guardrails Are Authoritative

The routing manager proposes.

The guardrail validator decides whether the proposal is allowed.

No model output may directly authorize high-risk actions.

7. Required Concepts
7.1 Resource

A resource is any declared thing DevLab may use or validate.

Resource types:

execution-node
model-node
model-runtime
remote-agent
tool-runtime
manual-runner
7.2 Node

A node is a machine/runtime environment with declared capabilities.

Node fields should include:

id
displayName
kind
os
connection
capabilities
workspaceAccess
limitations
status
lastValidatedAt

Node kinds:

local
ssh
http-only
manual
unknown
7.3 Execution Node

An execution node is a node allowed to perform repo/tool actions.

Execution node capabilities may include:

git
shell
filesystem
node
python
docker
worktree
test-runner
build-runner
vivado
android-emulator
7.4 Model Runtime

A model runtime is an inference-capable backend.

Examples:

Ollama endpoint
LM Studio endpoint
llama.cpp server
OpenAI-compatible local server
Codex
Claude Code
Copilot surface
manual handoff

Model runtime fields should include:

id
displayName
provider
runtime
model
endpoint
endpointNode
capabilities
costTier
marginalCost
allowedRiskLevels
hasWorkspaceAccess
hasToolAccess
degradedAllowed
status
lastValidatedAt
7.5 Workspace

A workspace is a repo/worktree path on an execution node.

Workspace fields should include:

nodeId
repoRoot
worktreeRoot
projectName
gitAvailable
writable
lastValidatedAt
7.6 Routing Manager

The routing manager produces a routing proposal.

It may be implemented by:

deterministic rules
local model
remote model
manual selection
hybrid approach

The manager is not inherently local and not inherently model-backed.

7.7 Guardrail Validator

The guardrail validator is deterministic.

It validates the routing manager’s proposal against:

policy
risk level
agent capability
node capability
tool access
approval requirements
workspace access
cost/rate-limit state
fallback rules
8. Required Configuration Files
8.1 Global Local Resource Config

v0.3 should introduce a local config file outside the repo:

~/.devlab/config/resources.local.json

This file stores personal machine/runtime information.

It should not be committed to project repos.

Example:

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
8.2 Project Adapter Compatibility

v0.3 must continue to use existing project adapter files:

AGENTS.md
.dev/project.json
.dev/commands.md
.dev/agent-overrides.md

Project adapters describe the project.

Resource config describes the user’s local/private environment.

These must remain separate.

9. Required CLI Surfaces

v0.3 should introduce resource/environment commands.

Exact names may change, but the required surfaces are:

devlab resources list
devlab resources add
devlab resources doctor
devlab resources status
devlab resources remove
devlab resources show <id>

devlab nodes list
devlab nodes doctor
devlab nodes status

devlab agents doctor
devlab agents status

devlab doctor
9.1 Interactive Resource Wizard

devlab resources add should be an interactive CLI wizard.

It should support adding:

execution node
model node
model runtime
remote coding agent
manual runner

Example flow:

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

The wizard should write to local config only.

9.2 Doctor Behavior

devlab doctor should include v0.3 resource validation in addition to existing project checks.

Doctor output should be grouped:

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

Doctor must not automatically start services unless explicitly requested by a later flag.

10. Environment Discovery / Validation
10.1 Discovery Model

v0.3 discovery is limited to declared resources.

Algorithm:

1. Load local resource config.
2. Load project adapter.
3. Build expected environment graph.
4. Probe declared nodes.
5. Probe declared model runtimes.
6. Probe declared tools.
7. Run tiny model/runtime smoke tests when allowed.
8. Mark capabilities as validated, degraded, unavailable, missing, or unknown.
9. Save resource status.
10. Expose validated status to router.
10.2 Resource States

Resources may have these states:

available
unavailable
offline
degraded
missing
needs-start
auth-failed
rate-limited
workspace-missing
tool-missing
model-missing
unknown
10.3 Model Runtime Validation

For Ollama-compatible runtimes, doctor should check:

HTTP endpoint reachable
/api/tags reachable
expected model appears in tags
tiny inference request succeeds
response can be parsed
optional JSON-output smoke test succeeds

If the service is not running but the node is reachable, status should be:

node reachable
service needs-start
agent unavailable
10.4 No Silent Auto-Discovery

v0.3 must not silently register auto-discovered resources.

If later helper logic notices a possible endpoint, it may only suggest:

Possible Ollama endpoint found at ...
Run devlab resources add to register it.

Auto-discovered resources must not be used for task execution until explicitly configured.

11. Routing Manager Requirements
11.1 Manager Input

The routing manager receives:

task packet
project adapter summary
agent registry
resource status
node profiles
model runtime profiles
tool policy
approval policy
cost/rate-limit state
user overrides
11.2 Manager Output

The routing manager must produce a structured proposal:

{
  "taskId": "task-...",
  "riskLevel": "low",
  "complexityLevel": "simple",
  "requiredCapabilities": ["repo-read", "basic-code"],
  "selectedExecutionNode": "kai-dev-box",
  "selectedModelRuntime": "qwen25-coder-7b",
  "selectedAgent": "local-qwen25-coder-7b",
  "assignedRoles": [
    {
      "role": "implementer",
      "agent": "local-qwen25-coder-7b"
    }
  ],
  "allowedTools": ["repo-read", "file-write-worktree", "git-diff"],
  "requiresApproval": false,
  "fallbackPlan": [
    "manual-handoff",
    "codex"
  ],
  "reason": "Low-risk code/doc task; local model is available and cheapest sufficient runtime."
}
11.3 Manager Backends

v0.3 must support at least deterministic routing.

Optional model-backed routing may be supported if v0.2 local model adapter is stable.

Backends:

deterministic
local-model
remote-model
manual
hybrid

Initial default:

deterministic first
optional local-model assisted proposal
validator always required
11.4 No Model-Only Authorization

Even if a model-backed manager is used, it cannot directly authorize:

secrets access
production deployment
schema migration
destructive file deletion
protected branch merge
external communication
paid cloud resource creation
credential changes

Those require deterministic approval checks.

12. Guardrail Validator Requirements
12.1 Validator Input

The validator receives:

routing proposal
task packet
resource status
policy config
project risk rules
agent profiles
node profiles
tool policy
approval policy
12.2 Validator Output

The validator returns:

{
  "status": "accepted",
  "decision": "allow",
  "requiredApprovals": [],
  "warnings": [],
  "modifications": [],
  "reason": "Selected runtime and tools are allowed for low-risk task."
}

Possible statuses:

accepted
accepted-with-warnings
modified
requires-approval
rejected
12.3 Validator Responsibilities

The validator must check:

selected execution node exists
selected execution node is available
selected execution node has required workspace access
selected model runtime exists
selected model runtime is available or explicitly degraded
selected model runtime is allowed for risk level
selected agent has required capabilities
selected tools are allowed for task risk
high-risk actions require approval
non-cheapest route has justification
fallback route is legal
model runtime is not assumed to have tool access
model runtime is not assumed to have workspace access
12.4 Required Rejections

The validator must reject:

route to missing agent
route to unavailable model without degraded fallback allowed
route to node without required capability
route requiring workspace on model-only node
route using high-risk tools without approval
route exposing secrets to unauthorized runtime
route using production/deploy tool without approval
route relying on auto-discovered but unregistered endpoint
route where selected local model exceeds allowed risk level
13. Fallback Routing Requirements

v0.3 must support structured fallback.

Fallback should be capability-aware and policy-checked.

Basic behavior:

1. If selected runtime fails transiently, retry once when safe.
2. If still failing, select next cheapest sufficient available runtime.
3. If fallback is weaker, mark degraded.
4. If task is high-risk, ask before fallback.
5. Record fallback in execution record.

Fallback status should include:

attempted runtime
failure reason
fallback runtime
degradation warning
approval required yes/no
final selected runtime

Example:

qwen25-coder-7b failed: endpoint unavailable
fallback: manual-handoff
degraded: yes
recorded: yes
14. Private / Local Model Testing Requirements

v0.3 should support using a private/local model runtime for real DevLab tests.

This does not make the model part of DevLab infrastructure.

The model remains external infrastructure.

DevLab must support:

declared local/private model runtime
endpoint validation
model availability check
tiny inference check
JSON-output check
routing to local/private model for low-risk tests
execution record showing model runtime used
fallback when model unavailable

v0.3 must not require:

Qwen specifically
Ollama specifically
same-machine inference
GPU availability
a model server that is always running
LAN broadcast discovery

Qwen2.5-Coder 7B may be used in personal setup and smoke tests, but it is not a product requirement.

15. Tool Access Requirements

v0.3 must preserve the distinction between:

model output
tool call proposal
actual tool execution

A model may propose an action.

DevLab decides whether the action is legal.

DevLab executes the tool only if allowed.

Tool access must remain tied to execution node and policy, not model runtime.

Examples:

Qwen can summarize a git diff.
Qwen cannot read git diff unless DevLab supplies it.
Qwen can suggest running tests.
Qwen cannot run tests unless DevLab runs the test command through an approved execution node.

v0.3 may include simple tool-result injection, but full model tool-calling loop is not required.

16. Execution Record Updates

v0.3 execution records must add:

routing_manager_backend
routing_proposal
validator_result
selected_execution_node
selected_model_runtime
selected_agent_runtime
assigned_roles
resource_validation_snapshot
fallback_chain
degraded_mode_used
approval_status

Example:

{
  "taskId": "task-20260429-...",
  "selectedExecutionNode": "kai-dev-box",
  "selectedModelRuntime": "qwen25-coder-7b",
  "selectedAgentRuntime": "local-qwen25-coder-7b",
  "routingManagerBackend": "deterministic",
  "validatorResult": "accepted-with-warnings",
  "warnings": [
    "Selected model runtime has no workspace access; DevLab supplied file context explicitly."
  ],
  "fallbacksUsed": [],
  "resourceValidationSnapshot": {
    "kai-dev-box": "available",
    "qwen25-coder-7b": "available"
  }
}
17. Required Storage

Runtime state remains outside project repos.

Required local directories:

~/.devlab/config/
~/.devlab/resource-status/
~/.devlab/agent-status/
~/.devlab/node-status/
~/.devlab/tasks/
~/.devlab/logs/

Required files may include:

~/.devlab/config/resources.local.json
~/.devlab/resource-status/latest.json
~/.devlab/node-status/latest.json
~/.devlab/agent-status/latest.json

Project repos should not store machine-specific resource state.

18. Security and Safety Requirements

v0.3 must be conservative.

18.1 No Silent Trust

No resource should be trusted only because it responded on the network.

18.2 No Secret Exposure by Default

DevLab must not send secrets, environment files, credentials, or private tokens to model runtimes unless explicitly allowed.

18.3 No Workspace Assumption

A model runtime must not be assumed to have repo access.

18.4 No Tool Assumption

A model runtime must not be assumed to have shell/tool access.

18.5 High-Risk Actions Require Approval

The validator must force approval for:

secret access
production deployment
database writes/migrations
destructive file operations
protected branch merge
credential/token changes
external communication
paid resource creation
large dependency upgrades
18.6 Explicit Exposure Required

If a model endpoint is remote, LAN, ZeroTier, or tunnel-based, DevLab may validate it but must not attempt to expose it automatically.

19. Testing Requirements

v0.3 should include tests at several levels.

19.1 Unit Tests

Must test:

resource schema validation
node schema validation
model runtime schema validation
routing proposal schema validation
validator accepts legal proposal
validator rejects illegal proposal
fallback selection
status normalization
workspace-access checks
tool-access checks
19.2 Integration Tests With Fake Runtime

Must support a fake local model runtime.

The fake runtime should simulate:

available model
unavailable model
malformed response
slow response
missing model
connection refused
19.3 Integration Tests With Real Private Model

If configured, DevLab should support opt-in tests against a real private model endpoint.

Example:

devlab test local-model
devlab agents doctor qwen25-coder-7b

These tests must be skipped when no local/private model is configured.

19.4 Remote Provider Smoke Tests

Remote provider tests must remain opt-in.

Normal test runs should not burn paid tokens.

19.5 Guardrail Regression Tests

Must include cases like:

local model selected for high-risk schema migration -> reject
model node selected as execution node without workspace -> reject
unavailable runtime selected without fallback -> reject
auto-discovered endpoint selected without registration -> reject
secret access allowed to local model by default -> reject
expensive remote model selected for low-risk summary without reason -> warn or modify
20. Required User-Facing Behavior
20.1 Resource Registration

User can run:

devlab resources add

and register a local/private model endpoint without editing JSON manually.

20.2 Doctor

User can run:

devlab doctor

and see project, node, agent, and model-runtime status.

20.3 Routing Transparency

When a task is routed, DevLab should show a compact routing summary:

Selected execution node: kai-dev-box
Selected model runtime: qwen25-coder-7b
Reason: low-risk task, local model available, cheapest sufficient
Validator: accepted
Approvals required: none
20.4 Degraded Mode Warning

If using a degraded fallback:

Warning: Using local-qwen25-coder-7b in degraded mode.
Reason: preferred remote model unavailable.
Allowed because task is low-risk.
20.5 Failure Message

If nothing works:

No valid route found.

Reason:
- qwen25-coder-7b unavailable: endpoint connection refused
- claude-code unavailable: auth failed
- manual runner available but task requires automated file edit

Suggested next steps:
1. Start Ollama and rerun doctor.
2. Mark manual runner allowed for this task.
3. Force another agent with --agent.
21. Acceptance Criteria

v0.3 is complete when:

DevLab can load declared resources from local config.
DevLab can represent execution nodes separately from model runtimes.
DevLab can represent model runtimes that do not have repo/workspace access.
DevLab can represent execution nodes that do not have local inference.
User can add resources through an interactive CLI wizard.
devlab doctor validates declared nodes.
devlab doctor validates declared model runtimes.
Ollama-compatible endpoint validation works.
Doctor can distinguish unavailable, missing-model, needs-start, degraded, and available states.
Routing manager can produce a structured routing proposal.
Routing proposal is schema-validated.
Guardrail validator accepts valid proposals.
Guardrail validator rejects invalid or unsafe proposals.
Router can select execution node and model runtime independently.
Router can prefer private/local model runtime for low-risk tests when available.
Router does not require local/private model runtime to exist.
Fallback routing works and is recorded.
Execution records include routing proposal, validator result, selected execution node, selected model runtime, selected agent/runtime, and fallback chain.
Normal tests can run without remote model calls.
Real private model tests are opt-in or skipped when unavailable.
Remote provider smoke tests remain opt-in.
No auto-discovered resource is silently trusted.
No high-risk action proceeds without approval.
22. Non-Blocking Future Work

The following should be considered later, not required for v0.3:

full GUI dashboard
TUI resource dashboard
automatic ZeroTier/LAN scanning
service auto-start lifecycle
SSH remote execution for tasks
persistent worker daemon
MCP client support
full model tool-call loop
model endpoint auth/proxy layer
encrypted local config
GitHub PR integration
cloud GPU node support
multi-project dashboard
23. Implementation Boundary for Coding Agents

This document defines requirements.

A coding agent may decide:

file structure
internal class/module names
schema implementation style
whether schemas use JSON Schema, Zod, or both
exact CLI command names if equivalent
test organization
doctor output formatting
status file layout
resource validation internals

A coding agent may not change:

runtime/role separation
execution-node/model-runtime separation
declared-before-discovered rule
guardrail validator authority
local/private model as optional infrastructure
no silent trust of discovered resources
no high-risk action without approval
resource config outside project repo
execution records must include routing/validation details
DevLab must work without a local/private model
24. v0.3 Summary

v0.3 is the environment-aware routing release.

It should make DevLab capable of using a real private model, like a Qwen model running through Ollama, without making that model part of DevLab itself.

The core idea:

Declare what exists.
Validate what works.
Route only through validated capabilities.
Let the manager propose.
Let the guardrails decide.
Record what happened.
Fallback safely.

My suggested title for this version is:

```txt
v0.3: Declared Environment Validation and Policy-Checked Routing

Not “discovery,” because the first version should not pretend it can magically find your ZeroTier/private model setup. It should let you declare resources, then DevLab should probe and validate them.