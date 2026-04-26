# Architecture Task Workflow

Workflow for architecture and design-heavy tasks.

## Example

```
devlab task --interactive "Redesign the database schema"
```

or

```
devlab task "Design a caching strategy for the API"
```

(Auto-detected as architecture if keywords present or --interactive flag used)

## Flow

```
1. User gives architecture/design task
2. DevLab enters interactive architecture mode
3. DevLab gathers context from project adapter/docs
4. DevLab proposes 2-3 options and recommends one
5. User makes key decisions (which option, tradeoffs, timeline)
6. DevLab records decisions as decision record
7. DevLab creates implementation plan
8. User selects execution mode (one-shot, assisted, interactive)
9. DevLab implements according to plan if approved
```

## Decision Points

### Step 4: Propose Options

DevLab gathers context (architecture docs, recent decisions, current schema) and proposes:

**Example:**

```markdown
## Option A: In-memory Cache (Redis)
- Pros: Fast, simple, good for session data
- Cons: requires Redis ops, not persistent
- Effort: 2-3 days
- Risk: medium (new ops dependency)

## Option B: Application Cache (Node.js in-memory)
- Pros: no new ops, works with existing code
- Cons: not distributed, memory-bounded
- Effort: 1 day
- Risk: low

## Option C: Database Cache Layer (PostgreSQL)
- Pros: persistent, queryable, no new ops
- Cons: slower than Redis, adds DB load
- Effort: 3-4 days
- Risk: medium-high (performance testing needed)

### Recommendation
Option B (Application Cache) for MVP:
- Lowest effort and risk
- Can upgrade to Redis later if needed
- Doesn't block shipping
```

### Step 5: User Decides

User chooses option and provides guidance:

```
I choose Option B.
Important: must work with the existing session handler.
Can add configuration to upgrade to Redis later.
```

### Step 7: Create Plan

DevLab creates an implementation plan:

```markdown
# Implementation Plan: Application Cache

1. Create src/cache/cache.ts with simple in-memory cache
2. Integrate with session handler in src/auth/session.ts
3. Add TTL support
4. Add tests in tests/cache/

Estimated effort: 1 day
```

### Step 8: Execution Mode

User chooses:

- **One-shot**: DevLab runs immediately (fast but less interactive)
- **Assisted**: DevLab asks before major changes
- **Interactive**: DevLab pauses and asks at key points

### Step 9: Implementation

DevLab runs the implementation plan according to chosen mode.

After implementation, same as normal task:
- Run quality gates
- Record execution
- Summarize changes and decisions

## Outcome

- Architecture decision recorded
- Implementation plan executed
- Decision record saved for future reference
- Code changes ready for review

## Decision Record

DevLab saves architecture decision to:

```
~/.devlab/tasks/<task-id>/decision-record.md
```

Includes:
- Options considered
- Option chosen and why
- Tradeoffs and risks
- Implementation plan
- User feedback

This becomes part of project history and guides future decisions.
