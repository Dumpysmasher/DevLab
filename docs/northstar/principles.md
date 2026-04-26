# Principles

DevLab is guided by seven core design principles.

## 1. One Active Project at a Time

DevLab operates on one attached repo/workspace at a time.

Multiple projects can be handled by running multiple DevLab instances or attaching DevLab to a different workspace.

DevLab should not maintain a global project registry, portfolio dashboard, or project-management layer.

## 2. Agentic, But Bounded

DevLab should be highly automated for implementation, testing, review, and documentation.

However, it must preserve user control over important decisions.

**High-level architecture** is interactive. DevLab proposes plans, options, tradeoffs, and recommendations, but the user decides key architecture choices.

**Lower-level execution** is selectable by task, with the default being agentic execution with approval gates.

## 3. Cheapest Sufficient Agent

DevLab should not always use the strongest or most expensive model.

It should use the **cheapest sufficiently capable agent** for the task, based on:
- capability
- risk
- cost
- rate-limit pressure
- current availability

## 4. Capability-Based Routing

DevLab should route work based on **capabilities** rather than hardcoded machine or provider assumptions.

Examples:
- Need Android emulator? → choose a node with Android/emulator capability
- Need CUDA/local model? → choose a GPU-capable node
- Need simple log summary? → use local model if available
- Need high-risk architecture review? → use a stronger paid model

## 5. Work Isolation by Default

DevLab should not freely modify your active working directory.

Normal execution should happen in **isolated git branches/worktrees**.

High-risk or future autonomous execution can use containers/sandboxes.

## 6. Git-First, GitHub-Optional

DevLab assumes Git when possible: branches, diffs, worktrees, and local execution records.

GitHub integration is useful but optional:
- issues
- pull requests
- GitHub Actions
- Copilot coding agent
- GitHub API/MCP integration

## 7. Local-First Where Practical

DevLab should prioritize **local execution** where possible to:
- reduce costs
- avoid rate limits
- preserve control

Cloud tools and external providers remain available when they are the best fit.
