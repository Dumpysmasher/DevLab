# v0.3 Testing and Acceptance

## Testing Requirements

v0.3 should include tests at several levels.

### Unit Tests

Must test:

- resource schema validation
- node schema validation
- model runtime schema validation
- routing proposal schema validation
- validator accepts a legal proposal
- validator rejects an illegal proposal
- fallback selection
- status normalization
- workspace-access checks
- tool-access checks

### Integration Tests With Fake Runtime

Must support a fake local model runtime.

The fake runtime should simulate:

- available model
- unavailable model
- malformed response
- slow response
- missing model
- connection refused

### Integration Tests With Real Private Model

If configured, DevLab should support opt-in tests against a real private model endpoint.

Examples:

- `devlab test local-model`
- `devlab agents doctor qwen25-coder-7b`

These tests must be skipped when no local or private model is configured.

### Remote Provider Smoke Tests

Remote provider tests must remain opt-in.

Normal test runs should not burn paid tokens.

### Guardrail Regression Tests

Must include cases like:

- local model selected for high-risk schema migration -> reject
- model node selected as execution node without workspace -> reject
- unavailable runtime selected without fallback -> reject
- auto-discovered endpoint selected without registration -> reject
- secret access allowed to local model by default -> reject
- expensive remote model selected for low-risk summary without reason -> warn or modify

## User-Facing Behavior

### Resource Registration

User can run `devlab resources add` and register a local or private model endpoint without editing JSON manually.

### Doctor

User can run `devlab doctor` and see project, node, agent, and model-runtime status.

### Routing Transparency

When a task is routed, DevLab should show a compact routing summary:

```txt
Selected execution node: kai-dev-box
Selected model runtime: qwen25-coder-7b
Reason: low-risk task, local model available, cheapest sufficient
Validator: accepted
Approvals required: none
```

### Degraded Mode Warning

If using a degraded fallback:

```txt
Warning: Using local-qwen25-coder-7b in degraded mode.
Reason: preferred remote model unavailable.
Allowed because task is low-risk.
```

### Failure Message

If nothing works:

```txt
No valid route found.

Reason:
- qwen25-coder-7b unavailable: endpoint connection refused
- claude-code unavailable: auth failed
- manual runner available but task requires automated file edit

Suggested next steps:
1. Start Ollama and rerun doctor.
2. Mark manual runner allowed for this task.
3. Force another agent with --agent.
```

## Acceptance Criteria

v0.3 is complete when:

- DevLab can load declared resources from local config.
- DevLab can represent execution nodes separately from model runtimes.
- DevLab can represent model runtimes that do not have repo or workspace access.
- DevLab can represent execution nodes that do not have local inference.
- User can add resources through an interactive CLI wizard.
- `devlab doctor` validates declared nodes.
- `devlab doctor` validates declared model runtimes.
- Ollama-compatible endpoint validation works.
- Doctor can distinguish unavailable, missing-model, needs-start, degraded, and available states.
- Routing manager can produce a structured routing proposal.
- Routing proposal is schema-validated.
- Guardrail validator accepts valid proposals.
- Guardrail validator rejects invalid or unsafe proposals.
- Router can select execution node and model runtime independently.
- Router can prefer private or local model runtime for low-risk tests when available.
- Router does not require a local or private model runtime to exist.
- Fallback routing works and is recorded.
- Execution records include routing proposal, validator result, selected execution node, selected model runtime, selected agent/runtime, and fallback chain.
- Normal tests can run without remote model calls.
- Real private model tests are opt-in or skipped when unavailable.
- Remote provider smoke tests remain opt-in.
- No auto-discovered resource is silently trusted.
- No high-risk action proceeds without approval.