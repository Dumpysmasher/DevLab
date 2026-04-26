# Routing and Local Manager

## Local Manager Purpose

The **local manager** is a cheap/local model-backed **routing and triage component**.

It should help reduce unnecessary usage of expensive/rate-limited agents.

### Inputs

The local manager receives:

- task packet
- active project adapter
- agent registry
- node registry
- tool access policy
- approval policy
- cost/rate-limit state

### Outputs

The local manager produces:

- task classification (low/medium/high-risk, simple/medium/complex)
- risk estimate
- complexity estimate
- selected agents (in fallback order)
- selected roles (implementer, reviewer, etc.)
- selected node (local, remote, etc.)
- workflow proposal (one-shot, interactive, etc.)
- required approvals
- fallback plan

## Local Manager Authority

The local manager makes **normal routing decisions** within the provided policy.

A **deterministic guardrail validator** checks the manager's output before execution.

### Guardrail Validator Responsibilities

- verify selected agents are allowed for risk level
- verify tool access is allowed
- verify node has required capabilities
- force approval for high-risk actions
- reject unauthorized secret/deploy/destructive actions
- flag non-cheapest choices unless justified

## Routing Priority

Decision order:

1. **Required capability** — Can the agent/node do this work?
2. **Risk level** — What is the danger level? Use cheaper agents for low-risk.
3. **Cheapest sufficient agent** — Among capable agents, choose the cheapest.
4. **Current availability/rate-limit state** — Is the preferred agent available?
5. **User preference** — Manual override?
6. **Fallback/degraded mode** — If nothing else works, offer degraded option.

## Routing Policy

```
Use the cheapest agent that is sufficiently capable and safe for the task.
```

### Examples

- **"Add a log statement"** (low-risk, simple) → local model if available, else Gemini free tier
- **"Fix compiler error"** (low-risk, medium) → Gemini, Codex
- **"Implement new feature"** (medium-risk, complex) → Codex, Claude Code (cost vs capability tradeoff)
- **"Redesign auth system"** (high-risk, very complex) → Claude Code only, interactive mode, requires approval
- **"Deploy to production"** (very high-risk) → manual approval required, not automation

## v0.1 Local Manager

For v0.1, do not require a sophisticated local manager. Use **deterministic routing** based on:

- **risk level** (low/medium/high) — determined by task or user flag
- **complexity** (simple/medium/complex) — simple heuristic: number of files changed estimate
- **hardcoded rules** — e.g., if high-risk, always ask for approval; if simple, one-shot execution

Example v0.1 rules:
```
if risk == high or complexity == complex:
  → interactive mode
elif risk == high:
  → show approval gate
else:
  → one-shot execution

agents := [local_model, gemini, codex, claude]
for agent in agents:
  if agent.available and agent.cost_tier <= max_cost:
    → use this agent
    → break
```

Later versions will add:
- lightweight local model-based routing
- cost-aware multi-agent orchestration
- better risk/complexity classification
- health check-based fallback
