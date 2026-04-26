# DevLab Documentation

DevLab documentation is organized into four buckets, plus schemas and templates.

## Documentation Buckets

### northstar/

**Identity and principles.** These docs define what DevLab is and how it fundamentally works.

- Mostly stable; change less often than version docs
- Conceptual and policy-driven
- Read these first to understand DevLab's core philosophy

Files:
- `README.md` — northstar overview
- `purpose.md` — why DevLab exists
- `principles.md` — core design principles
- `entity-model.md` — what are agents, nodes, tools, etc.
- `operating-model.md` — how DevLab interacts with users
- `non-goals.md` — what DevLab is explicitly not
- `locked-decisions.md` — decisions that define the system
- `open-questions.md` — open areas for future design

### systems/

**Durable system architecture and specifications.** These docs describe how DevLab works in detail.

- Not version-specific; apply to all versions unless replaced
- More concrete than northstar docs, but not tied to v0.1
- Describe interfaces, contracts, and major subsystems

Files:
- `README.md` — systems overview
- `runner-contract.md` — how DevLab talks to execution providers
- `context-bundle.md` — what context DevLab packages for runners
- `agent-system.md` — agent registry, cost model, availability
- `routing-and-local-manager.md` — how work is routed to agents/nodes
- `node-system.md` — node profiles, selection, SSH execution
- `project-adapter.md` — AGENTS.md and .dev/ files
- `work-isolation.md` — branch/worktree isolation
- `tool-policy-and-approvals.md` — risk tiers, approval gates
- `execution-records.md` — how DevLab records task outcomes
- `state-and-storage.md` — where DevLab keeps config and state

### versions/

**Implementation plans for each version.** These docs describe what we are building now or next.

- Version-specific; tied to v0.1, v0.2, etc.
- Less stable than northstar/systems docs
- Narrow and focused on that version's scope

Current versions:
- `v0.1/` — CLI foundation, task packets, worktree isolation, manual handoff runner
- `v0.2/` — agent registry, cost-aware routing, health checks (placeholder)

### workflows/

**Behavioral flows for common task types.** These docs describe how DevLab behaves during normal, architecture-heavy, and high-risk tasks.

Files:
- `README.md` — workflows overview
- `normal-task.md` — standard implementation flow
- `architecture-task.md` — architecture/design task flow
- `high-risk-task.md` — high-risk action flow (approvals, etc.)

## Recommended Reading Order

1. **northstar/README.md** — overview of identity
2. **northstar/principles.md** — design principles
3. **systems/runner-contract.md** — how runners work
4. **systems/context-bundle.md** — what context runners need
5. **systems/work-isolation.md** — how work is isolated
6. **systems/tool-policy-and-approvals.md** — approval gates
7. **systems/execution-records.md** — what gets recorded
8. **versions/v0.1/README.md** — v0.1 scope
9. **workflows/normal-task.md** — typical task flow

## For Coding Agents

When implementing DevLab features, follow this order:

1. Read all of **northstar/** to understand identity
2. Read **systems/runner-contract.md** and **systems/context-bundle.md** (fundamental contracts)
3. Read **systems/work-isolation.md**, **systems/tool-policy-and-approvals.md**, **systems/execution-records.md**
4. Read **systems/** completeness
5. Read the current version's implementation plan and scope
6. Read relevant workflow docs

Do not implement features that violate northstar principles or durable system specs.

## Structure

```
docs/
  README.md                      (this file)
  northstar/                     (7 files: identity)
  systems/                       (11 files: architecture)
  versions/                      (7 files: implementation plans)
    v0.1/
    v0.2/
  workflows/                     (4 files: task flows)
```

See [../README.md](../README.md) for the repo structure and top-level overview.
