import test from "node:test";
import assert from "node:assert/strict";
import {
  buildManualHandoffPrompt,
  extractManualResultBody,
  parseManualRunnerResult,
  RESULT_MARKER,
} from "./manualHandoffRunner.js";

test("extractManualResultBody reads content after the template marker", () => {
  const body = extractManualResultBody(`# Result\n\n${RESULT_MARKER}\n\nHello\nWorld\n`);
  assert.equal(body, "Hello\nWorld");
});

test("parseManualRunnerResult accepts fenced JSON", () => {
  const result = parseManualRunnerResult(`
Here is the result:

\`\`\`json
{"runner_id":"manual-handoff-v0.3","status":"partial_success","summary":"Updated two files.","files_changed":["src/a.ts"]}
\`\`\`
`);

  assert.equal(result.status, "partial_success");
  assert.deepEqual(result.files_changed, ["src/a.ts"]);
});

test("parseManualRunnerResult keeps agent_id from structured output", () => {
  const result = parseManualRunnerResult(`{"agent_id":"codex","status":"success","summary":"done"}`);
  assert.equal(result.agent_id, "codex");
});

test("buildManualHandoffPrompt includes routing context", () => {
  const prompt = buildManualHandoffPrompt({
    taskPacket: {
      task_id: "task-1",
      title: "Implement runner",
      raw_user_request: "Implement runner",
      active_project_root: "/repo",
      goal: "Implement runner",
      risk_level: "medium",
      complexity_level: "medium",
      architecture_mode: false,
      execution_mode: "assisted_execution",
      required_capabilities: [],
      selected_agent: "codex",
      selected_execution_node: "local-dev-node",
      selected_agent_details: [{
        agent_id: "codex",
        source: "default",
        reason: "Selected as the balanced default.",
        available: true,
        cost_tier: "medium",
      }],
      agent_availability: [{
        agent_id: "codex",
        available: true,
        source: "doctor",
        status: "available",
        summary: "Codex is reachable.",
        checked_at: new Date().toISOString(),
      }],
      routing_summary: "Codex was selected.",
      routing_proposal: {
        taskId: "task-1",
        riskLevel: "medium",
        complexityLevel: "medium",
        requiredCapabilities: [],
        selectedAgent: "codex",
        selectedExecutionNode: "local-dev-node",
        assignedRoles: [{ role: "implementer", agentId: "codex" }],
        allowedTools: ["shell"],
        requiresApproval: false,
        fallbackPlan: [],
        reason: "Selected as the balanced default.",
      },
      validator_result: {
        status: "accepted",
        decision: "allow",
        requiredApprovals: [],
        warnings: [],
        modifications: [],
        reason: "ok",
      },
      assigned_roles: [{ role: "implementer", agentId: "codex" }],
      allowed_tools: ["shell"],
      approval_gates: [],
      test_plan: [],
      fallback_plan: [],
      dependency_status_snapshot: {
        nodeStatuses: { "local-dev-node": "available" },
        runtimeStatuses: {},
        harnessStatuses: {},
        providerServiceStatuses: {},
        agentStatuses: { codex: "available" },
      },
      status: "created",
      created_at: new Date().toISOString(),
    },
    contextBundle: {
      context_bundle_id: "ctx-1",
      task_id: "task-1",
      active_project_root: "/repo",
      project_summary: "Project summary",
      relevant_files: [],
      relevant_docs: [],
      git_status: "## main",
      git_diff: "",
      recent_related_execution_records: [],
      redactions_applied: [],
      created_at: new Date().toISOString(),
    },
    session: {
      branch_name: "task-1",
      worktree_path: "/repo/.worktree/task-1",
      task_dir: "/repo/.devlab/task-1",
      selected_agent_id: "codex",
      selected_execution_node_id: "local-dev-node",
    },
  });

  assert.match(prompt, /Selected agent:/);
  assert.match(prompt, /Selected execution node:/);
  assert.match(prompt, /Availability: Codex is reachable\./);
  assert.match(prompt, /Validator: accepted/);
});
