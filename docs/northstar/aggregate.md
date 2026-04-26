# DevLab Northstar Architecture

## 1. Purpose

DevLab is a personal agentic software development ecosystem. It is designed to let the user give a development task to DevLab and have DevLab plan, route, execute, test, review, and document the work using the best available combination of AI agents, tools, nodes, and project context.

DevLab is not a project management system. It does not track a portfolio of projects, maintain project timelines, or act as a dashboard for all work. DevLab attaches to one active project at a time and acts as an agentic implementation environment for that project.

The northstar goal is:

```txt
User gives DevLab a task.
DevLab understands the active project.
DevLab creates a structured task packet.
DevLab chooses agents, tools, nodes, and execution mode.
DevLab performs the implementation inside isolated workspaces.
DevLab asks the user for key decisions and high-risk approvals.
DevLab runs tests/checks where possible.
DevLab produces code changes, documentation changes, execution records, and optional PRs.
```

DevLab should feel like an upgraded personal version of Codex, Claude Code, GitHub Copilot, local models, and development tooling working together under one consistent policy and workflow.

---

## 2. Core Design Principles

### 2.1 One Active Project at a Time

DevLab operates on one attached repo/workspace at a time. Multiple projects can be handled by running multiple DevLab instances or attaching DevLab to a different workspace.

DevLab should not maintain a global project registry, portfolio dashboard, or project-management layer.

### 2.2 Agentic, But Bounded

DevLab should be highly automated for implementation, testing, review, and documentation. However, it must preserve user control over important decisions.

High-level architecture is interactive. DevLab proposes plans, options, tradeoffs, and recommendations, but the user decides key architecture choices.

Lower-level execution is selectable by task, with the default being agentic execution with approval gates.

### 2.3 Cheapest Sufficient Agent

DevLab should not always use the strongest or most expensive model. It should use the cheapest sufficiently capable agent for the task, based on capability, risk, cost, rate-limit pressure, and current availability.

### 2.4 Capability-Based Routing

DevLab should route work based on capabilities rather than hardcoded machine or provider assumptions.

Examples:

```txt
Need Android emulator -> choose a node with Android/emulator capability.
Need CUDA/local model -> choose a GPU-capable node.
Need simple log summary -> use local model if available.
Need high-risk architecture review -> use a stronger paid model.
```

### 2.5 Work Isolation by Default

DevLab should not freely modify the user’s active working directory. Normal execution should happen in isolated git branches/worktrees. High-risk or future autonomous execution can use containers/sandboxes.

### 2.6 Git-First, GitHub-Optional

DevLab assumes Git when possible: branches, diffs, worktrees, and local execution records. GitHub integration is useful but optional.

Optional GitHub features include:

```txt
issues
pull requests
GitHub Actions
Copilot coding agent
GitHub API/MCP integration
```

### 2.7 Local-First Where Practical

DevLab should prioritize local execution where possible to reduce costs, avoid rate limits, and preserve control. Cloud tools and external providers remain available when they are the best fit.

---

## 3. Entity Model

## 3.1 DevLab

DevLab is the top-level agentic development ecosystem. It is not only a repo, not only a CLI, and not only a set of prompts. It is the orchestration system that connects tasks, agents, tools, nodes, policies, and project context.

Northstar DevLab includes:

```txt
CLI/chat control interface
task packet system
agent registry
node registry
tool registry
cost/rate-limit model
local manager
routing policy
guardrail validator
project adapter reader
worktree manager
execution recorder
approval system
optional GitHub integration
optional memory/search layer
```

## 3.2 Active Project Context

The active project context is the repo/workspace DevLab is currently attached to.

DevLab should normally attach by being launched from inside the target repo:

```bash
cd path/to/project
devlab task "Fix the BLE graph bug"
```

Alternative attachment modes may include:

```bash
devlab --repo path/to/project
devlab attach path/to/project
VS Code workspace attachment
```

The active project context includes:

```txt
repo root
git status
project adapter
AGENTS.md
available commands
known architecture docs
current branch
current task state
```

## 3.3 Agent

In user-facing language, an agent means a specific AI-powered provider/runtime instance.

Examples:

```txt
Codex agent
Claude Code agent
GitHub Copilot agent/surface
Gemini CLI agent
local model agent
```

DevLab should not define agent primarily as an abstract role. Roles are temporary responsibilities assigned to agents.

## 3.4 Role

A role is a temporary responsibility assigned to an agent for a task.

Examples:

```txt
architect
implementer
reviewer
tester
docs writer
security reviewer
embedded/FPGA specialist
mobile specialist
DevOps reviewer
```

Roles are fluid. The same agent may act as implementer in one task, reviewer in another, and architect in another.

## 3.5 Tool

A tool is an external capability an agent or DevLab can access.

Examples:

```txt
shell
git
filesystem
MCP server
test runner
package manager
database client
browser/devtools
GitHub API
Docker
Vivado
Android emulator
local model server
```

Tools are governed by risk tiers and approval rules.

## 3.6 Node

A node is a machine/runtime environment that participates in DevLab.

A physical machine can exist outside DevLab. DevLab should not assume machines are permanent or exclusive to DevLab. Instead, a machine may be registered as a DevLab node with declared capabilities.

Node examples:

```txt
Windows command node
Linux build node
GPU/mobile node
future cloud GPU node
future Mac node
```

## 3.7 Capability

A capability is a routing attribute used internally.

Capabilities may belong to agents, tools, or nodes.

Examples:

```txt
strong reasoning
large context
code editing
shell execution
repo search
git worktree support
docker
cuda
gpu
android-emulator
vivado
local-llm
cheap/free
high-cost
high-review-quality
```

---

## 4. User Interaction Model

## 4.1 Control Interfaces

Northstar DevLab supports multiple control interfaces:

```txt
CLI/chat first
GitHub issue/task sync later
TUI later if useful
web dashboard optional/future
```

The first-class interface should be a Node/TypeScript CLI.

Expected command style:

```bash
devlab init
devlab doctor
devlab attach
devlab task "Fix the BLE graph bug and clean up the parser"
devlab task --interactive "Refactor the auth architecture"
devlab status
devlab approve
devlab record show
devlab agents status
devlab nodes status
```

## 4.2 Interaction Mode

DevLab supports both one-shot and interactive modes.

Default behavior:

```txt
simple/low-risk task -> one-shot execution
medium task -> compact plan/task packet summary
high-risk or architecture-heavy task -> interactive architecture/planning mode
explicit --interactive flag -> always interactive
```

## 4.3 Decision Style

DevLab uses a mixed decision style.

Normal/default decisions use recommendation-first decision blocks:

```md
## Decision: <Name>

### Context
Why this matters.

### Recommendation
What DevLab recommends and why.

### Options
A. ...
B. ...
C. Custom

### My choice
[user chooses]
```

Small choices can use lightweight approval prompts.

Major choices should become fuller decision records.

---

## 5. Task Model

## 5.1 Natural Language Input

The user gives DevLab natural-language development tasks.

Example:

```txt
Fix the BLE graph bug and clean up the parser.
```

DevLab converts this into a structured task packet.

## 5.2 Task Packet

A task packet is DevLab’s internal structured representation of a user request.

Recommended fields:

```txt
task_id
title
raw_user_request
active_project_root
goal
non_goals
assumptions
constraints
affected_areas
risk_level
complexity_level
architecture_mode
execution_mode
required_capabilities
selected_agents
selected_node
allowed_tools
approval_gates
test_plan
fallback_plan
status
created_at
updated_at
```

Task packets are shown based on risk/complexity:

```txt
low-risk -> compact summary or proceed
medium-risk -> compact task packet summary
high-risk/architecture-heavy -> full task packet + approval
```

## 5.3 Execution Modes

Default execution mode is agentic execution with approval gates.

Execution modes:

```txt
A. Advisory only
B. Assisted execution
C. Agentic execution with approval gates
D. Fully autonomous inside protected branch/sandbox
E. Fully autonomous including merge/deploy when explicitly allowed
```

DevLab defaults to C.

Architecture mode is interactive by default for high-level design work.

---

## 6. Agent System

## 6.1 Agent Registry

DevLab maintains an agent registry describing available AI provider/runtime instances.

Primary agents:

```txt
Codex
Claude Code
GitHub Copilot / Copilot agent surface
```

Secondary/fallback agents:

```txt
Gemini CLI
local model agents
manual prompt/handoff runner
```

The registry should track:

```txt
agent id
display name
provider/surface
available modes
capabilities
cost tier
marginal cost
rate-limit pressure
context strength
reasoning strength
implementation strength
review strength
preferred use cases
avoid use cases
allowed risk levels
automation controllability
degraded/fallback warning
current availability
manual overrides
```

## 6.2 Agent Cost Model

DevLab should optimize for the cheapest sufficiently capable agent.

Cost model fields:

```txt
costTier: local | free | cheap | medium | expensive
marginalCost: none | low | medium | high
rateLimitPressure: low | medium | high | exhausted | unknown
subscriptionType: free | student | paid | enterprise | unknown
preferredUseCases
avoidUseCases
degradedAllowed
```

Example routing preferences:

```txt
local model -> summaries, log triage, cheap routing, boilerplate with warning
Gemini -> cheap broad-context/fallback work
Copilot -> IDE/chat/implementation assistance where controllable
Codex -> implementation, debugging, test fixing
Claude Code -> architecture, high-quality review, complex multi-file reasoning
```

This ordering is not fixed. DevLab should select by capability, risk, availability, and cost.

## 6.3 Agent Availability

DevLab should perform active health checks and support manual override.

Health checks may include:

```txt
CLI installed
auth/session valid
tiny dry-run works
local model server reachable
previous run status
rate-limit/error signals
```

Manual overrides:

```txt
mark claude rate-limited
disable local models
force codex
prefer copilot for simple edits
mark agent unavailable
```

## 6.4 Agent Fallback

Fallback behavior:

```txt
1. Retry once if failure appears transient.
2. Fall back to next cheapest sufficiently capable agent.
3. Show degraded warning if fallback is weaker.
4. Ask before fallback on high-risk tasks.
5. Record fallback in execution record.
```

## 6.5 Copilot Model

DevLab treats Copilot as a first-class multi-model agent surface, not a single model and not merely an inline autocomplete tool.

Copilot may expose:

```txt
IDE chat
inline edit
agent mode
GitHub issue/PR workflows
CLI interface if available
custom Copilot agents
underlying model selection where exposed
```

DevLab separates capability from controllability.

Copilot may be highly capable, but DevLab should only automate Copilot through stable supported interfaces. Where direct automation is not available, DevLab can use Copilot via semi-automated or manual handoff.

---

## 7. Local Manager and Routing

## 7.1 Local Manager Purpose

The local manager is a cheap/local model-backed routing and triage component.

It should help reduce unnecessary usage of expensive/rate-limited agents.

The local manager receives:

```txt
task packet
active project adapter
agent registry
node registry
tool access policy
approval policy
cost/rate-limit state
```

It outputs:

```txt
task classification
risk estimate
complexity estimate
selected agents
selected roles
selected node
workflow proposal
required approvals
fallback plan
```

## 7.2 Local Manager Authority

The local manager makes normal routing decisions within the provided policy.

A deterministic guardrail validator checks the manager’s output before execution.

Guardrail validator responsibilities:

```txt
verify selected agents are allowed for risk level
verify tool access is allowed
verify node has required capabilities
force approval for high-risk actions
reject unauthorized secret/deploy/destructive actions
flag non-cheapest choices unless justified
```

## 7.3 Routing Priority

Routing priority:

```txt
1. Required capability
2. Risk level
3. Cheapest sufficient agent
4. Current rate-limit/availability state
5. User preference
6. Fallback/degraded mode if needed
```

Policy:

```txt
Use the cheapest agent that is sufficiently capable and safe for the task.
```

---

## 8. Node System

## 8.1 Node Abstraction

DevLab tracks nodes by capabilities and roles, not by permanent physical-machine identity.

A physical machine may be added, removed, renamed, or repurposed. DevLab should care about what the node can currently do.

## 8.2 Node Profiles

Each node should have a self-declared profile.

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

## 8.3 Doctor Validation

`devlab doctor` validates node capabilities.

Checks may include:

```txt
git installed
ssh available
docker reachable
node/pnpm available
python/uv available
cuda visible
vivado installed
android emulator available
agent CLIs installed/authenticated
local model server running
project clone accessible
```

## 8.4 Node Availability

Node states:

```txt
available
offline
busy
degraded
unauthenticated
missing-tools
unknown
```

DevLab checks node availability at task start and updates status after failures.

## 8.5 Node Selection

DevLab chooses nodes based on required capabilities. It only asks the user when node selection fails, is ambiguous, or creates risk.

Examples:

```txt
Docker/Linux task -> Linux-capable node
Android task -> Android/emulator-capable node
CUDA/local model task -> GPU node
planning/docs task -> command node
Vivado task -> node with Vivado
```

## 8.6 Remote Execution

Remote node execution should be SSH-first.

Future options:

```txt
persistent worker daemon
self-hosted runner
cloud sandbox node
```

## 8.7 Workspace Access Across Nodes

Default model:

```txt
Each node keeps its own local clone.
Nodes sync through Git.
```

Avoid relying on network-mounted folders across Windows/Linux unless necessary.

Fallback for non-Git projects:

```txt
file snapshot/copy workflow
```

---

## 9. Project Adapter

## 9.1 Purpose

A project adapter tells DevLab how to understand and operate on the active project.

DevLab should ask before adding adapter files to existing projects. Repos created from a DevLab template can include adapters automatically.

## 9.2 Default Adapter Files

Recommended default:

```txt
AGENTS.md
.dev/project.json
.dev/commands.md
.dev/agent-overrides.md
```

## 9.3 AGENTS.md

Repo-specific agent rules visible to AI coding agents.

Should include:

```txt
project overview
hard rules
files/directories to avoid
architecture docs to read first
testing expectations
style conventions
approval requirements
known pitfalls
```

## 9.4 .dev/project.json

Machine-readable project metadata.

Example fields:

```json
{
  "name": "example-project",
  "projectTypes": ["web", "backend"],
  "primaryLanguages": ["typescript"],
  "packageManager": "pnpm",
  "defaultBranch": "main",
  "importantPaths": {
    "docs": "docs/",
    "src": "src/",
    "tests": "tests/"
  },
  "commands": {
    "install": "pnpm install",
    "dev": "pnpm dev",
    "test": "pnpm test",
    "lint": "pnpm lint",
    "build": "pnpm build"
  },
  "riskRules": {
    "schemaChangesRequireApproval": true,
    "deployRequiresApproval": true,
    "secretChangesRequireApproval": true
  }
}
```

## 9.5 .dev/commands.md

Human/agent-readable command guide.

Should include:

```txt
setup commands
dev commands
test commands
lint/build commands
database commands
deployment commands if any
known command caveats
```

## 9.6 .dev/agent-overrides.md

Project-specific modifications to global agent behavior.

Examples:

```txt
For this repo, never edit generated files.
For this repo, ask before changing database schema.
For this repo, frontend and backend live in separate apps.
For this repo, run test X before reporting success.
```

---

## 10. Work Isolation

## 10.1 Default Isolation

DevLab should use Git worktree + branch isolation by default.

Normal task execution:

```txt
create task branch
create isolated worktree
run agents/tools in worktree
run tests/checks
produce diff/summary/execution record
```

## 10.2 Future High-Risk Isolation

For high-risk or more autonomous execution, DevLab can later use:

```txt
containerized sandbox
disposable VM/cloud sandbox
restricted filesystem view
read-only project snapshot
```

## 10.3 Worktree Naming

Suggested worktree naming:

```txt
~/.devlab/worktrees/<project-name>/<task-id>-<short-slug>/
```

Suggested branch naming:

```txt
devlab/<task-id>-<short-slug>
```

---

## 11. Tool Access and Risk Policy

## 11.1 Tool Risk Tiers

DevLab uses risk-tiered tool access.

Low-risk tools, normally auto-allowed:

```txt
repo read
file search
git status
git diff
read docs
run lint/test commands
read package metadata
local log summarization
```

Medium-risk tools, usually auto-allowed inside approved task/worktree:

```txt
file write in worktree
branch creation
worktree creation
package install
local database read
non-production command execution
formatting commands
```

High-risk tools, approval required:

```txt
secret access
production deployment
cloud billing/resource changes
database writes/migrations
destructive file operations
merge to protected branches
credential/token changes
external communication on user’s behalf
schema migrations
large dependency upgrades
```

## 11.2 Tool Access Model

Agents can use most allowed tools automatically based on task mode and risk level.

Highest-risk tools require explicit approval.

## 11.3 Approval Model

Approvals are action-specific.

Normal approval format:

```txt
Approval required: <action type>

Action:
  What DevLab wants to do

Target:
  Where it will happen

Risk:
  Why approval is needed

Rollback:
  How it can be undone, if applicable

Recommendation:
  Approve / reject / modify, with reasoning

Choices:
  A. Approve
  B. Reject
  C. Modify
```

High-risk approvals should be saved as full approval records.

---

## 12. Execution Records

## 12.1 Purpose

DevLab should keep concise execution records by default and full logs only when debugging, high-risk, or explicitly requested.

Execution records provide accountability and make it easier to resume, review, or audit agent work.

## 12.2 Default Execution Record Fields

```txt
task_id
task_summary
start_time
end_time
active_project
branch
worktree_path
selected_node
agent_assignments
tools_used
files_changed
commands_run
tests_run
approvals_requested
approvals_granted
fallbacks_used
failures_encountered
final_status
summary_of_changes
known_risks
follow_up_notes
```

## 12.3 Storage

Runtime execution records should live outside the project repo by default.

Suggested location:

```txt
~/.devlab/tasks/
~/.devlab/logs/
~/.devlab/approvals/
```

Project-local `.devlab/` runtime state can exist if useful, but should not be the default for existing projects.

---

## 13. State and Storage

## 13.1 Global DevLab Repo

DevLab’s source of truth should be a dedicated GitHub repo named `devlab`.

This repo contains:

```txt
DevLab CLI source code
northstar docs
architecture docs
agent runner adapters
node tooling
project templates
policy defaults
schemas
setup docs
```

## 13.2 Local DevLab Home

Temporary runtime state should live outside active projects by default.

Suggested layout:

```txt
~/.devlab/
  config/
  tasks/
  worktrees/
  logs/
  approvals/
  node-status/
  agent-status/
  cache/
```

## 13.3 Project-Local Committed Adapter

Inside project repo, committed:

```txt
AGENTS.md
.dev/project.json
.dev/commands.md
.dev/agent-overrides.md
```

Inside project repo, not preferred by default:

```txt
runtime logs
agent scratchpads
global DevLab internals
node status
cost/rate-limit state
```

---

## 14. Implementation Form

## 14.1 Language and Runtime

DevLab should be a Node/TypeScript CLI from the beginning.

Reasons:

```txt
works well on Windows and Linux
good CLI ecosystem
easy JSON/YAML handling
good shell/SSH orchestration
fits user’s existing JavaScript/Node background
can later support TUI or local web UI
```

## 14.2 Proposed Repo Structure

```txt
devlab/
  package.json
  tsconfig.json
  README.md
  AGENTS.md
  docs/
    northstar-architecture.md
    operating-model.md
    agent-system.md
    node-system.md
    project-adapter.md
    tool-policy.md
    execution-records.md
    roadmap.md
  src/
    cli/
    core/
    tasks/
    agents/
    nodes/
    tools/
    routing/
    approvals/
    adapters/
    worktrees/
    records/
    config/
  templates/
    project-adapter/
    repo-template/
  schemas/
    task-packet.schema.json
    project-adapter.schema.json
    agent-profile.schema.json
    node-profile.schema.json
  examples/
```

## 14.3 CLI Style

Hybrid CLI:

```txt
normal commands for setup/status/doctor
natural-language commands for development tasks
interactive mode for complex/risky work
```

Example:

```bash
devlab doctor
devlab agents status
devlab nodes status
devlab task "Add read receipts to chat"
devlab task --interactive "Redesign the database schema"
```

---

## 15. Northstar Workflow

## 15.1 Normal Implementation Task

```txt
1. User runs DevLab from active repo.
2. User gives natural-language task.
3. DevLab builds task packet.
4. DevLab reads project adapter and AGENTS.md.
5. Local manager classifies task and routes agents/nodes/tools.
6. Guardrail validator checks policy.
7. DevLab creates task branch/worktree.
8. Selected agent performs implementation.
9. DevLab runs tests/checks.
10. If failures occur, DevLab retries/fallbacks/escalates.
11. Reviewer agent or review pass inspects diff if needed.
12. DevLab writes execution record.
13. DevLab summarizes changes, tests, risks, and next steps.
14. Optional: DevLab opens PR if GitHub integration is available and approved.
```

## 15.2 Architecture-Heavy Task

```txt
1. User gives architecture/design task.
2. DevLab enters interactive architecture mode.
3. DevLab gathers context from project adapter/docs.
4. DevLab proposes options and recommends one.
5. User makes key decisions.
6. DevLab records decisions.
7. DevLab creates implementation plan.
8. User selects execution mode.
9. DevLab implements if approved.
```

## 15.3 High-Risk Task

High-risk tasks include:

```txt
schema migrations
secrets/config changes
production deployment
destructive operations
large architecture changes
paid resource changes
protected branch merge
```

High-risk workflow:

```txt
1. DevLab identifies high-risk action.
2. DevLab pauses.
3. DevLab presents action-specific approval.
4. User approves/rejects/modifies.
5. DevLab records approval.
6. DevLab proceeds only within approved scope.
```

---

## 16. Northstar Non-Goals

DevLab should not become:

```txt
a general project management app
a portfolio tracker for all projects
a replacement for Git
a replacement for VS Code
a cloud deployment platform by default
a secret manager
a fully autonomous production operator without explicit authorization
a system that always uses the most expensive model
a system that assumes one permanent machine setup
```

DevLab may integrate with those categories later, but they are not core identity.

---

## 17. Versioning Direction

Versioning should be considered after the northstar architecture is stable.

Likely phases:

```txt
v0.1: single-project CLI, task packets, worktree isolation, one automated runner, execution records
v0.2: agent registry, cost-aware routing, health checks, manual Copilot/Claude handoff
v0.3: local manager, guardrail validator, fallback routing, node profiles
v0.4: multiple automated runners, SSH node execution, doctor checks
v0.5: GitHub PR integration, richer approvals, better review/test flows
v1.0: stable agentic implementation environment with documented policies and extension points
```

These are placeholders, not final commitments.

---

## 18. Decisions Locked So Far

```txt
1. Name: DevLab
2. Machine abstraction: nodes with capabilities/roles, not permanent physical machines
3. Source of truth: dedicated GitHub repo named devlab
4. DevLab/project boundary: global standards in DevLab, project-specific adapter in project
5. Project adapter: flexible, default lightweight structured adapter
6. Maturity path: agentic orchestration platform, initially implemented through docs/templates/scripts/CLI foundation
7. Control interface: multiple interfaces, CLI/chat first
8. Task model: structured task packet internally, possible GitHub issue sync later
9. Orchestrator behavior: interactive architecture, selectable lower-level execution
10. Default execution mode: agentic execution with approval gates
11. Agent routing: dynamic capability/cost/risk-based routing
12. Role layer: define both roles and capabilities
13. Task decomposition: adaptive decomposition based on complexity
14. Human decisions: mixed, recommendation-first by default
15. Memory/knowledge: durable docs + temporary task state, searchable index later
16. Work isolation: Git worktree/branch default, container/sandbox later
17. Project scope: one active project at a time, not project management
18. Project attachment: start inside current repo by default
19. Task input: natural language converted to task packet
20. Task packet visibility: based on risk/complexity
21. Agent ontology: user-facing agent = provider/runtime instance; internal capabilities tracked
22. Role assignment: risk-based
23. Tool access: risk-tiered, mostly automatic except highest risk
24. Approval model: action-specific, full records for high-risk
25. Execution record: concise by default, full logs when needed
26. Output target: local branch/worktree + summary/record, PR optional
27. Git/GitHub: Git-first, GitHub-optional
28. Node selection: capability-based automatic selection unless problems arise
29. Node registration: self-declared profile + doctor validation, auto-discovery later
30. Node availability: check at task start and update after failures
31. Remote execution: SSH-first, daemons/runners later
32. Repo access across nodes: separate clones synced through Git, snapshots for non-Git later
33. State location: runtime state outside project by default
34. Project-local files: ask before adding adapter files to existing projects
35. Implementation form: Node/TypeScript CLI from the beginning
36. CLI command style: hybrid CLI, TUI later if useful
37. CLI interaction: one-shot when simple, interactive when needed/requested
38. Agent execution interface: adapter-based runners, implement one/two first
39. Primary agents: Codex, Claude Code, Copilot; local models fallback with degraded warnings
40. Routing priority: cheapest sufficiently capable agent
41. Local manager: policy-aware local manager decides normally, guardrails validate
42. Agent cost model: cost tier + rate-limit state + use-case preferences
43. Agent availability: active health checks + manual override, API quota later
44. Agent fallback: controlled fallback with degradation warnings
45. Copilot model: first-class multi-model agent surface; automate only through stable interfaces
46. Schema/detail authority: DevLab can choose practical schemas/file formats/tool tiers automatically unless architecture/security/workflow changes
```

---

## 19. Open Areas for Future Design

These do not need to block northstar documentation, but should be revisited before implementation:

```txt
exact CLI command API
first automated runner implementation
local manager model choice
whether local manager runs through Ollama, LM Studio, or another runtime
how to detect Copilot automation surfaces
whether Claude Code has a stable CLI automation path for runner integration
how Codex task invocation should be wrapped
how to store encrypted or sensitive local config
whether DevLab should support plugin extensions
whether schemas should be JSON Schema, Zod, or both
how much context to pass to each agent
how to safely summarize large repos
how to handle generated files and monorepos
```

---

## 20. Northstar Summary

DevLab is a personal agentic implementation environment. It attaches to one project at a time, converts natural-language development tasks into structured task packets, and uses a cost-aware, capability-aware routing system to assign AI agents, tools, and nodes. It operates inside isolated branches/worktrees, asks the user for key decisions and high-risk approvals, and records what happened.

The system is ambitious, but its architecture should keep the main ideas simple:

```txt
Task in.
Context loaded.
Route intelligently.
Execute safely.
Ask when it matters.
Record everything important.
Produce useful code.
```
