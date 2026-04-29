# v0.3 Routing, Guardrails, and Fallback

## Routing Manager

The routing manager produces a routing proposal.

It may be implemented by:

- deterministic rules
- local model
- remote model
- manual selection
- hybrid approach

The manager is not inherently local and not inherently model-backed.

## Manager Input

The routing manager receives:

- task packet
- project adapter summary
- agent registry
- resource status
- node profiles
- model runtime profiles
- tool policy
- approval policy
- cost and rate-limit state
- user overrides

## Manager Output

The routing manager must produce a structured proposal:

```json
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
  "fallbackPlan": ["manual-handoff", "codex"],
  "reason": "Low-risk code/doc task; local model is available and cheapest sufficient runtime."
}
```

## Required Routing Behavior

v0.3 must support at least deterministic routing.

Optional model-backed routing may be supported if the v0.2 local model adapter is stable.

Initial default:

- deterministic first
- optional local-model assisted proposal
- validator always required

Even if a model-backed manager is used, it cannot directly authorize high-risk actions such as secrets access, production deployment, schema migration, destructive file deletion, protected branch merge, external communication, paid cloud resource creation, or credential changes.

## Guardrail Validator

The guardrail validator is deterministic.

It validates the routing manager's proposal against:

- policy
- risk level
- agent capability
- node capability
- tool access
- approval requirements
- workspace access
- cost and rate-limit state
- fallback rules

## Validator Input

The validator receives:

- routing proposal
- task packet
- resource status
- policy config
- project risk rules
- agent profiles
- node profiles
- tool policy
- approval policy

## Validator Output

The validator returns:

```json
{
  "status": "accepted",
  "decision": "allow",
  "requiredApprovals": [],
  "warnings": [],
  "modifications": [],
  "reason": "Selected runtime and tools are allowed for low-risk task."
}
```

Possible statuses:

- accepted
- accepted-with-warnings
- modified
- requires-approval
- rejected

## Validator Responsibilities

The validator must check:

- selected execution node exists
- selected execution node is available
- selected execution node has required workspace access
- selected model runtime exists
- selected model runtime is available or explicitly degraded
- selected model runtime is allowed for risk level
- selected agent has required capabilities
- selected tools are allowed for task risk
- high-risk actions require approval
- non-cheapest route has justification
- fallback route is legal
- model runtime is not assumed to have tool access
- model runtime is not assumed to have workspace access

## Required Rejections

The validator must reject:

- route to missing agent
- route to unavailable model without degraded fallback allowed
- route to node without required capability
- route requiring workspace on model-only node
- route using high-risk tools without approval
- route exposing secrets to unauthorized runtime
- route using production or deploy tool without approval
- route relying on auto-discovered but unregistered endpoint
- route where selected local model exceeds allowed risk level

## Fallback Routing

v0.3 must support structured fallback.

Fallback should be capability-aware and policy-checked.

Basic behavior:

1. If the selected runtime fails transiently, retry once when safe.
2. If it still fails, select the next cheapest sufficient available runtime.
3. If fallback is weaker, mark the route degraded.
4. If the task is high-risk, ask before fallback.
5. Record the fallback in the execution record.

Fallback status should include:

- attempted runtime
- failure reason
- fallback runtime
- degradation warning
- approval required yes/no
- final selected runtime

Example:

```txt
qwen25-coder-7b failed: endpoint unavailable
fallback: manual-handoff
degraded: yes
recorded: yes
```

## Tool Access Requirement

v0.3 must preserve the distinction between model output, tool call proposal, and actual tool execution.

A model may propose an action.

DevLab decides whether the action is legal.

DevLab executes the tool only if allowed.

Tool access must remain tied to execution node and policy, not model runtime.