# Systems

Durable system architecture and specifications. These docs are not version-specific; they apply to all versions unless replaced.

## Overview

Systems docs describe **how DevLab works** in concrete detail:
- how runners and agents interact (runner-contract.md)
- what context runners need (context-bundle.md)
- agent registry and cost model (agent-system.md)
- routing and local manager (routing-and-local-manager.md)
- node model and selection (node-system.md)
- project adapter (project-adapter.md)
- work isolation (work-isolation.md)
- tool access and approvals (tool-policy-and-approvals.md)
- execution recording (execution-records.md)
- state and storage (state-and-storage.md)

Systems docs are more concrete than northstar docs, but not tied to v0.1.

## Files

- **[runner-contract.md](runner-contract.md)** — How DevLab talks to execution providers
- **[context-bundle.md](context-bundle.md)** — What context DevLab packages for runners
- **[agent-system.md](agent-system.md)** — Agent registry, cost model, availability, fallback
- **[routing-and-local-manager.md](routing-and-local-manager.md)** — Routing logic and local manager
- **[node-system.md](node-system.md)** — Node abstraction, profiles, selection
- **[project-adapter.md](project-adapter.md)** — AGENTS.md and .dev/ files
- **[work-isolation.md](work-isolation.md)** — Branch/worktree isolation, naming
- **[tool-policy-and-approvals.md](tool-policy-and-approvals.md)** — Risk tiers, approval gates, secrets
- **[execution-records.md](execution-records.md)** — Recording task outcomes and quality gates
- **[state-and-storage.md](state-and-storage.md)** — Where DevLab keeps config and state

## Key Insight

Systems docs specify **interfaces and contracts**, not implementation details.

A runner must fulfill the runner contract. Execution records must have required fields. Context bundles must include certain sources. These are durable specs that guide implementation without constraining technology choices.
