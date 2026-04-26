# Schemas

JSON schemas defining the structure of core DevLab data types.

## Overview

These schemas provide:
- **Validation**: Ensure data matches expected structure
- **Documentation**: Show what fields are required and their types
- **IDE support**: Enable type checking in editors that support JSON Schema

All schemas use **JSON Schema draft 2020-12**.

## Files

### Core Data Structures

- **[task-packet.schema.json](task-packet.schema.json)** — Task representation
  - Fields: task_id, title, goal, risk_level, status, created_at, etc.
  - Used when creating a new task

- **[context-bundle.schema.json](context-bundle.schema.json)** — Project context for runners
  - Fields: context_bundle_id, task_id, relevant_files, git_diff, commands, etc.
  - Used when passing context to a runner

- **[runner-result.schema.json](runner-result.schema.json)** — Runner output
  - Fields: runner_id, status, summary, files_changed, commands_run, tests_run, etc.
  - Returned by runners after execution

- **[execution-record.schema.json](execution-record.schema.json)** — Recorded task execution
  - Fields: task_id, task_summary, start_time, final_status, files_changed, etc.
  - Saved after task completes; used for audit and history

### Configuration Structures

- **[project-adapter.schema.json](project-adapter.schema.json)** — Project configuration
  - Fields: name, projectTypes, packageManager, commands, riskRules, etc.
  - From `.dev/project.json`

### Registry Structures

- **[agent-profile.schema.json](agent-profile.schema.json)** — Agent registry entry
  - Fields: agent_id, display_name, capabilities, cost_tier, availability, etc.
  - Describes an AI agent (Codex, Claude Code, Copilot, etc.)

- **[node-profile.schema.json](node-profile.schema.json)** — Node registry entry
  - Fields: node_id, display_name, capabilities, state, etc.
  - Describes a machine or runtime where tasks can execute

## Using Schemas

### In Code

**Node.js (TypeScript)**:

```typescript
import schema from './task-packet.schema.json';
import Ajv from 'ajv';

const ajv = new Ajv();
const validate = ajv.compile(schema);

const isValid = validate(taskPacketData);
if (!isValid) {
  console.error(validate.errors);
}
```

### In IDE

**VS Code**: Add to workspace settings to enable validation:

```json
{
  "json.schemas": [
    {
      "fileMatch": ["**/*task-packet.json"],
      "url": "./schemas/task-packet.schema.json"
    }
  ]
}
```

### In Documentation

Schemas serve as documentation for DevLab internals. If you need to understand what fields are in an execution record, look at [execution-record.schema.json](execution-record.schema.json).

## Extensions

Projects can extend schemas by:
1. Inheriting from base schema using `allOf`
2. Adding project-specific fields
3. Adding validation rules

Example:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "MyProjectTaskPacket",
  "allOf": [
    { "$ref": "https://devlab.dev/schemas/task-packet.schema.json" },
    {
      "type": "object",
      "properties": {
        "myProjectField": { "type": "string" }
      }
    }
  ]
}
```
