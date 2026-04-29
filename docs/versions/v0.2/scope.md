# v0.2 Scope: Agent Registry and Basic Routing

## Goal

v0.2 makes DevLab aware of multiple agents and able to choose among them intentionally. DevLab should know what agents are configured, what they cost, whether they are available, what they are good at, and whether they can be automated or require manual handoff.

## In Scope

### Agent System

- [ ] Add `.dev/agents.json`
- [ ] Add agent profile schema
- [ ] Scaffold default agents during `devlab init`
- [ ] Support Codex, Claude Code, Copilot, and local/manual agents as registry entries
- [ ] Support multiple accounts or instances for the same provider
- [ ] Track cost tier, capabilities, allowed risk levels, and automation controllability
- [ ] Track manual availability/rate-limit state

### Routing

- [ ] Add deterministic router
- [ ] Select cheapest sufficiently capable available agent
- [ ] Route based on required capabilities, risk, cost tier, availability, and user preference
- [ ] Support `--agent <id>` manual override
- [ ] Fail clearly on invalid agent override
- [ ] Record routing decision and reason

### Health / Status

- [ ] Add basic agent status checks
- [ ] Detect configured/enabled/disabled state
- [ ] Detect obvious CLI/path availability where possible
- [ ] Allow user to mark agent unavailable or rate-limited
- [ ] Surface agent status in `devlab doctor` or `devlab agents status`

### Runners

- [ ] Improve manual handoff templates
- [ ] Associate handoff prompts/results with selected agent
- [ ] Add basic runner result validation
- [ ] Optionally add one more automated runner if a stable interface exists

### Project Adapter

- [ ] Improve default `AGENTS.md`
- [ ] Improve `.dev/commands.md`
- [ ] Keep project adapter lightweight
- [ ] Defer complex approval rules engine

### Execution Records

- [ ] Persist selected agent
- [ ] Persist routing reason
- [ ] Persist manual override state
- [ ] Persist availability/degraded-mode/fallback notes
- [ ] Add basic task record browsing/show commands if not already good enough

## Deferred

- AI-based local manager
- Guardrail validator
- Full fallback routing
- Node profiles
- SSH/cloud nodes
- Full multi-agent orchestration
- Production automation
- Web UI
- Monorepo support
- Trend analytics over task history
- Complex approval rules engine