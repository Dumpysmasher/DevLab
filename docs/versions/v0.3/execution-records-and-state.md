# v0.3 Execution Records, State, and Security

## Execution Record Updates

v0.3 execution records must add:

- `routing_manager_backend`
- `routing_proposal`
- `validator_result`
- `selected_execution_node`
- `selected_model_runtime`
- `selected_agent_runtime`
- `assigned_roles`
- `resource_validation_snapshot`
- `fallback_chain`
- `degraded_mode_used`
- `approval_status`

Example:

```json
{
  "taskId": "task-20260429-...",
  "selectedExecutionNode": "kai-dev-box",
  "selectedModelRuntime": "qwen25-coder-7b",
  "selectedAgentRuntime": "local-qwen25-coder-7b",
  "routingManagerBackend": "deterministic",
  "validatorResult": "accepted-with-warnings",
  "warnings": [
    "Selected model runtime has no workspace access; DevLab supplied file context explicitly."
  ],
  "fallbacksUsed": [],
  "resourceValidationSnapshot": {
    "kai-dev-box": "available",
    "qwen25-coder-7b": "available"
  }
}
```

## Required Storage

Runtime state remains outside project repos.

Required local directories:

- `~/.devlab/config/`
- `~/.devlab/resource-status/`
- `~/.devlab/agent-status/`
- `~/.devlab/node-status/`
- `~/.devlab/tasks/`
- `~/.devlab/logs/`

Required files may include:

- `~/.devlab/config/resources.local.json`
- `~/.devlab/resource-status/latest.json`
- `~/.devlab/node-status/latest.json`
- `~/.devlab/agent-status/latest.json`

Project repos should not store machine-specific resource state.

## Security and Safety Requirements

v0.3 must be conservative.

### No Silent Trust

No resource should be trusted only because it responded on the network.

### No Secret Exposure by Default

DevLab must not send secrets, environment files, credentials, or private tokens to model runtimes unless explicitly allowed.

### No Workspace Assumption

A model runtime must not be assumed to have repo access.

### No Tool Assumption

A model runtime must not be assumed to have shell or tool access.

### High-Risk Actions Require Approval

The validator must force approval for:

- secret access
- production deployment
- database writes or migrations
- destructive file operations
- protected branch merge
- credential or token changes
- external communication
- paid resource creation
- large dependency upgrades

### Explicit Exposure Required

If a model endpoint is remote, LAN, ZeroTier, or tunnel-based, DevLab may validate it but must not attempt to expose it automatically.