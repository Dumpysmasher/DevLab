# v0.2 Scope (Provisional)

**Note**: v0.2 scope is provisional. It will be clarified after v0.1 is used in practice.

## Likely In Scope

### Agent System

- [ ] Agent registry (structured profiles for Codex, Claude Code, Copilot, etc.)
- [ ] Agent availability checks (before task: is agent reachable?)
- [ ] Rate-limit/manual override state (can track if agent hit quota)
- [ ] Agent cost tiers in registry

### Routing and Local Manager

- [ ] Lightweight local manager (very simple; may not need ML)
- [ ] Deterministic + heuristic-based agent selection
- [ ] Basic health checks before routing
- [ ] Manual override support (force agent, mark unavailable, etc.)

### Runners

- [ ] Improved manual handoff runner (better templates)
- [ ] Possibly one more automated runner (if stable interface found)
- [ ] Runner result validation

### Project Adapter

- [ ] Richer AGENTS.md templates
- [ ] Better .dev/commands.md guidance
- [ ] Optional .dev/approval-rules.json for complex approval logic

### Execution Records

- [ ] Better browsing/search of past tasks
- [ ] Task summary comparison
- [ ] Trend analysis (which tasks fail most often?)

## Still Deferred

- Cloud nodes
- Full multi-agent orchestration
- Production automation (no auto-deploy yet)
- Web UI (CLI only in v0.1/v0.2)
- Monorepo support
- Full local manager with AI-based routing

See [deferred.md](deferred.md) for full list.

## Timing

v0.2 will start planning after v0.1 is released and initial usage patterns are understood.
