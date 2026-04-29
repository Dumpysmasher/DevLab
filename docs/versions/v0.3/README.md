# v0.3

v0.3 is the environment-aware routing release.

This version introduces the missing middle layer between project understanding and agent execution:

- declared environment resources
- node profiles
- execution-node vs model-runtime separation
- doctor validation for declared resources
- routing proposals plus deterministic guardrails
- structured fallback routing
- richer execution records

The core idea for v0.3 is:

```txt
Declare what exists.
Validate what works.
Route only through validated capabilities.
Let the manager propose.
Let the guardrails decide.
Record what happened.
Fallback safely.
```

## Suggested Title

```txt
v0.3: Declared Environment Validation and Policy-Checked Routing
```

## Read This Version

- [scope.md](scope.md) for the product boundary and locked principles
- [resources-and-doctor.md](resources-and-doctor.md) for resource modeling, config, CLI, and validation
- [routing-and-guardrails.md](routing-and-guardrails.md) for proposal, validation, and fallback behavior
- [execution-records-and-state.md](execution-records-and-state.md) for persistence and security rules
- [testing-and-acceptance.md](testing-and-acceptance.md) for tests, user-facing behavior, and completion criteria
- [deferred.md](deferred.md) for out-of-scope and future work
- [aggregate.md](aggregate.md) for the original combined draft

## Outcome

By the end of v0.3, DevLab should be able to answer:

```txt
What machines/runtimes/tools are available?
Which ones are actually healthy right now?
Where can repo work happen?
Where can inference happen?
Which agent/runtime should handle this task?
Is that route allowed by policy?
What fallback should happen if the first choice fails?
```

v0.3 must work even when no local/private model runtime is available.