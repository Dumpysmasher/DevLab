# Northstar

The northstar docs define DevLab's stable identity and core principles.

## Overview

Northstar documentation describes:

- **What DevLab is** (purpose.md)
- **How DevLab fundamentally works** (principles.md)
- **What entities are involved** (entity-model.md)
- **How DevLab interacts with users** (operating-model.md)
- **What DevLab explicitly is not** (non-goals.md)
- **What decisions define the system** (locked-decisions.md)
- **What questions remain open** (open-questions.md)

These docs should change less often than version-specific or system specs. They define the core identity.

## The DevLab Loop

The northstar loop is simple:

```
Task in.
Context loaded.
Route intelligently.
Execute safely.
Ask when it matters.
Record everything important.
Produce useful code.
```

## Files

- **[purpose.md](purpose.md)** — Why DevLab exists
- **[principles.md](principles.md)** — Seven core design principles
- **[entity-model.md](entity-model.md)** — DevLab, agents, roles, tools, nodes, capabilities
- **[operating-model.md](operating-model.md)** — CLI/chat-first; one-shot, compact, or interactive modes
- **[non-goals.md](non-goals.md)** — What DevLab is not
- **[locked-decisions.md](locked-decisions.md)** — 46 decisions that define the system
- **[open-questions.md](open-questions.md)** — 13 open areas for future design

## Key Insight

DevLab is a **personal agentic implementation environment**, not a project manager. It attaches to one project at a time, packages work into task packets, routes to execution providers, and records outcomes.

DevLab is ambitious but keeps core ideas simple: task in, context loaded, route, execute, ask, record, deliver.
