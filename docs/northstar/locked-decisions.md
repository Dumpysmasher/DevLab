# Locked Decisions

These 46 decisions define the DevLab system. They should not be changed lightly, as they affect core architecture, workflow, and stability.

## Identity

1. **Name**: DevLab
2. **Source of truth**: dedicated GitHub repo named `devlab`

## Machine and Node Model

3. **Node abstraction**: nodes with capabilities/roles, not permanent physical machines
4. **Node registration**: self-declared profile + doctor validation, auto-discovery later
5. **Node availability**: check at task start and update after failures
6. **Remote execution**: SSH-first, daemons/runners later
7. **Repo access across nodes**: separate clones synced through Git, snapshots for non-Git later

## Project and Adapter Model

8. **Project scope**: one active project at a time, not project management
9. **Project attachment**: start inside current repo by default
10. **Project-local files**: ask before adding adapter files to existing projects
11. **DevLab/project boundary**: global standards in DevLab, project-specific adapter in project
12. **Project adapter**: flexible, default lightweight structured adapter

## Task and Execution Model

13. **Task input**: natural language converted to task packet
14. **Task model**: structured task packet internally, possible GitHub issue sync later
15. **Task packet visibility**: based on risk/complexity
16. **Orchestrator behavior**: interactive architecture, selectable lower-level execution
17. **Default execution mode**: agentic execution with approval gates
18. **Execution modes**: advisory, assisted, agentic with gates, autonomous in sandbox, autonomous with merge

## Work Isolation

19. **Work isolation**: Git worktree/branch default, container/sandbox later
20. **State location**: runtime state outside project by default

## Agent and Runner Model

21. **Agent ontology**: user-facing agent = provider/runtime instance; internal capabilities tracked
22. **Primary agents**: Codex, Claude Code, Copilot; local models fallback with degraded warnings
23. **Copilot model**: first-class multi-model agent surface; automate only through stable interfaces
24. **Agent cost model**: cost tier + rate-limit state + use-case preferences
25. **Agent availability**: active health checks + manual override, API quota later
26. **Agent fallback**: controlled fallback with degradation warnings

## Routing and Agent Assignment

27. **Agent routing**: dynamic capability/cost/risk-based routing
28. **Routing priority**: cheapest sufficiently capable agent
29. **Local manager**: policy-aware local manager decides normally, guardrails validate
30. **Node selection**: capability-based automatic selection unless problems arise

## Role Assignment

31. **Role layer**: define both roles and capabilities
32. **Role assignment**: risk-based

## Tool Access

33. **Tool access**: risk-tiered, mostly automatic except highest risk
34. **Tool access model**: agents use most allowed tools automatically based on task mode/risk level

## Approvals and Policy

35. **Approval model**: action-specific, full records for high-risk
36. **Approval gates**: distinct from quality gates; enforced separately
37. **Highest-risk tools**: require explicit approval

## Execution Records and Accountability

38. **Execution record**: concise by default, full logs when needed
39. **Output target**: local branch/worktree + summary/record, PR optional

## Version and Implementation Model

40. **Maturity path**: agentic orchestration platform, initially implemented through docs/templates/scripts/CLI foundation
41. **Implementation form**: Node/TypeScript CLI from the beginning
42. **Control interface**: multiple interfaces, CLI/chat first

## Developer Decisions

43. **Task decomposition**: adaptive decomposition based on complexity
44. **Human decisions**: mixed, recommendation-first by default
45. **Memory/knowledge**: durable docs + temporary task state, searchable index later

## Schema and Configuration Authority

46. **Schema/detail authority**: DevLab can choose practical schemas/file formats/tool tiers automatically unless they affect architecture, security, workflow, or cost

---

See [open-questions.md](open-questions.md) for areas that should be revisited before implementation.
