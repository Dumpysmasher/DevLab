# Operating Model

## Control Interfaces

Northstar DevLab supports multiple control interfaces:

- **CLI/chat first** — primary interface for v0.1+
- **GitHub issue/task sync** — later (optional)
- **TUI** — later if useful
- **web dashboard** — optional/future

The first-class interface should be a Node/TypeScript CLI.

Expected command style:

```bash
devlab init
devlab doctor
devlab attach
devlab task "Fix the BLE graph bug and clean up the parser"
devlab task --interactive "Refactor the auth architecture"
devlab status
devlab approve
devlab record show
devlab agents status
devlab nodes status
```

## Interaction Modes

DevLab supports both **one-shot** and **interactive** modes.

### Default Behavior

```
simple/low-risk task           → one-shot execution
medium task                    → compact plan/task packet summary
high-risk/architecture-heavy   → interactive architecture/planning mode
explicit --interactive flag    → always interactive
```

### Mode Examples

**One-shot (low-risk):**
```
devlab task "Add a log statement"
→ Task created, worktree created, manual handoff generated, done.
```

**Compact summary (medium-risk):**
```
devlab task "Refactor module initialization"
→ Task packet displayed, asks to confirm, proceeds.
```

**Interactive (architecture or high-risk):**
```
devlab task --interactive "Redesign the database schema"
→ DevLab gathers context.
→ DevLab proposes options.
→ User chooses.
→ DevLab creates implementation plan.
→ User selects execution mode.
→ Implementation happens.
```

## Decision Style

DevLab uses a **mixed decision style**.

### Normal/Default Decisions

Use recommendation-first decision blocks:

```md
## Decision: <Name>

### Context
Why this matters.

### Recommendation
What DevLab recommends and why.

### Options
A. ...
B. ...
C. Custom

### My choice
[user chooses]
```

### Small Choices

Use lightweight approval prompts.

### Major Choices

Become fuller decision records.
