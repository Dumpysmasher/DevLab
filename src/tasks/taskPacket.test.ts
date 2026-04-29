import test from "node:test";
import assert from "node:assert/strict";
import { createTaskPacket, slugify } from "./taskPacket.js";

test("slugify keeps a short stable slug", () => {
  assert.equal(slugify("Fix the manual handoff runner, please."), "fix-the-manual-handoff-runner-please");
});

test("createTaskPacket derives the configured checks", () => {
  const taskPacket = createTaskPacket(
    "Implement the runner",
    "/repo",
    {
      name: "repo",
      commands: {
        test: "npm test",
        lint: "npm run lint",
      },
    },
    {
      agent_id: "codex",
      source: "default",
      reason: "Selected as default.",
      available: true,
      cost_tier: "medium",
    },
    [
      {
        agent_id: "codex",
        available: true,
        source: "doctor",
        summary: "codex ok",
        checked_at: new Date().toISOString(),
        status: "available",
      },
    ],
    "Codex was selected.",
    {
      taskId: "placeholder",
      riskLevel: "medium",
      complexityLevel: "simple",
      requiredCapabilities: [],
      selectedAgent: "codex",
      selectedExecutionNode: "local-dev-node",
      assignedRoles: [{ role: "implementer", agentId: "codex" }],
      allowedTools: ["shell", "git"],
      requiresApproval: false,
      fallbackPlan: [],
      reason: "Codex was selected.",
      selectedHarness: "manual-handoff-harness",
    },
    {
      status: "accepted",
      decision: "allow",
      requiredApprovals: [],
      warnings: [],
      modifications: [],
      reason: "ok",
    },
    {
      nodeStatuses: { "local-dev-node": "available" },
      runtimeStatuses: {},
      harnessStatuses: { "manual-handoff-harness": "available" },
      providerServiceStatuses: {},
      agentStatuses: { codex: "available" },
    },
    "task-1",
  );

  assert.deepEqual(taskPacket.test_plan, ["test", "lint"]);
  assert.equal(taskPacket.task_id, "task-1");
  assert.equal(taskPacket.execution_mode, "assisted_execution");
  assert.equal(taskPacket.selected_agent, "codex");
  assert.equal(taskPacket.selected_execution_node, "local-dev-node");
});
