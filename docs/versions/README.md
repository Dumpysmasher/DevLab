# Versions

Implementation plans for each version of DevLab.

## Overview

Version docs describe **what we are building now or next**:

- Version-specific scope
- Version-specific implementation plan
- What's in scope and what's deferred
- Acceptance criteria

Version docs are **less stable** than northstar/systems docs and are tied to specific releases.

## Current and Future Versions

- **v0.1** — CLI foundation, task packets, worktree isolation, manual handoff runner
- **v0.2** — Agent registry, cost-aware routing, health checks (placeholder)

## Reading Order

1. Start with [v0.1/README.md](v0.1/README.md) for overview
2. Read [v0.1/scope.md](v0.1/scope.md) for what's in/out
3. Read [v0.1/implementation-plan.md](v0.1/implementation-plan.md) for steps
4. Read [v0.1/acceptance-criteria.md](v0.1/acceptance-criteria.md) for done-ness

## Files

### v0.1

- `v0.1/README.md` — v0.1 overview and goal
- `v0.1/scope.md` — what's in and out of scope
- `v0.1/implementation-plan.md` — ordered implementation phases
- `v0.1/acceptance-criteria.md` — definition of done for v0.1
- `v0.1/deferred.md` — what's explicitly deferred

### v0.2

- `v0.2/README.md` — v0.2 placeholder
- `v0.2/scope.md` — likely in scope (provisional)
- `v0.2/deferred.md` — still deferred

## Version Philosophy

- **v0.1 is narrow and focused** — CLI skeleton, one runner, basic isolation, record keeping
- **v0.2+ are placeholders** — scope clarifies after v0.1 usage
- **Each version completes a coherent feature set** — not partial implementations
- **Deferred list is explicit** — no hidden scope creep

See docs for stable architecture and philosophy: [../northstar/](../northstar/), [../systems/](../systems/)
