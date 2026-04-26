# Agent System

## Agent Registry

DevLab maintains an **agent registry** describing available AI provider/runtime instances.

### Primary Agents

- Codex
- Claude Code
- GitHub Copilot / Copilot agent surface

### Secondary/Fallback Agents

- Gemini CLI
- local model agents (Ollama, LM Studio, etc.)
- manual prompt/handoff runner

## Registry Fields

The registry should track for each agent:

```json
{
  "agent_id": "codex-v1",
  "display_name": "Codex",
  "provider": "OpenAI",
  "available_modes": ["completion", "edit"],
  "capabilities": ["code_generation", "debugging", "test_fixing"],
  "cost_tier": "medium",
  "marginal_cost": "per_token",
  "rate_limit_pressure": "low",
  "context_strength": "high",
  "reasoning_strength": "medium",
  "implementation_strength": "high",
  "review_strength": "medium",
  "preferred_use_cases": ["implementation", "debugging", "test fixing"],
  "avoid_use_cases": ["architecture design", "high-risk review"],
  "allowed_risk_levels": ["low", "medium"],
  "automation_controllability": "high",
  "degraded_warning": null,
  "current_availability": "available",
  "manual_overrides": []
}
```

## Agent Cost Model

DevLab should optimize for the **cheapest sufficiently capable agent**.

### Cost Model Fields

```json
{
  "cost_tier": "local | free | cheap | medium | expensive",
  "marginal_cost": "none | low | medium | high",
  "rate_limit_pressure": "low | medium | high | exhausted | unknown",
  "subscription_type": "free | student | paid | enterprise | unknown",
  "preferred_use_cases": [ /* tasks this agent is good for */ ],
  "avoid_use_cases": [ /* tasks this agent should avoid */ ],
  "degraded_allowed": true
}
```

### Example Routing Preferences

```
local model
  → summaries, log triage, cheap routing, boilerplate (with warning)

Gemini
  → cheap broad-context/fallback work

Copilot
  → IDE/chat/implementation assistance where controllable

Codex
  → implementation, debugging, test fixing

Claude Code
  → architecture, high-quality review, complex multi-file reasoning
```

This ordering is **not fixed**. DevLab should select by capability, risk, availability, and cost.

## Agent Availability

DevLab should perform **active health checks** and support manual override.

### Health Checks

May include:
- CLI installed and in PATH
- auth/session valid (token refresh if needed)
- tiny dry-run works (e.g., API ping)
- local model server reachable
- previous run status (did it fail recently?)
- rate-limit/error signals from recent runs

### Manual Overrides

Users can:
- mark claude rate-limited
- disable local models
- force codex
- prefer copilot for simple edits
- mark agent unavailable

## Agent Fallback

Fallback behavior:

1. **Retry once** if failure appears transient
2. **Fall back** to next cheapest sufficiently capable agent
3. **Show degraded warning** if fallback is weaker
4. **Ask before fallback** on high-risk tasks
5. **Record fallback** in execution record

## Copilot Model

DevLab treats **Copilot as a first-class multi-model agent surface**, not a single model and not merely an inline autocomplete tool.

Copilot may expose:
- IDE chat
- inline edit
- agent mode
- GitHub issue/PR workflows
- CLI interface (if available)
- custom Copilot agents
- underlying model selection (where exposed)

### Controllability

DevLab separates **capability** from **controllability**.

Copilot may be highly capable, but DevLab should **only automate Copilot through stable supported interfaces**.

Where direct automation is not available, DevLab can use Copilot via:
- semi-automated handoff (DevLab prepares prompt, user runs in Copilot)
- manual handoff (user copies context, runs in Copilot)

## v0.1 Agent Support

For v0.1, do not require all agents to work. Support:

1. **Manual handoff runner** — works with any agent the user has access to
2. **One additional agent** if it has a stable automation interface (Codex API, local model, etc.)

Later versions will add more runners and improve agent orchestration.
