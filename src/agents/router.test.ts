import test from "node:test";
import assert from "node:assert/strict";
import { routeTaskToAgent } from "./router.js";
import { createResourceGraph } from "../resources/config.js";
import type { DoctorReport, ResourceConfig } from "../core/types.js";

test("routeTaskToAgent prefers a controllable agent for high-risk work", () => {
  const graph = createResourceGraph(createConfig());
  const report = createReport();

  const result = routeTaskToAgent({
    graph,
    report,
    projectRoot: process.cwd(),
    riskLevel: "high",
    complexityLevel: "complex",
  });

  assert.equal(result.selectedAgent.id, "claude-code");
  assert.equal(result.selectedExecutionNode.id, "local-dev-node");
  assert.equal(result.selection.source, "heuristic");
});

test("routeTaskToAgent respects a forced agent override", () => {
  const graph = createResourceGraph(createConfig());
  const report = createReport({
    "claude-code": "unavailable",
  });

  const result = routeTaskToAgent({
    graph,
    report,
    projectRoot: process.cwd(),
    forcedAgentId: "copilot",
    riskLevel: "high",
    complexityLevel: "complex",
  });

  assert.equal(result.selectedAgent.id, "copilot");
  assert.equal(result.selection.source, "forced");
});

test("routeTaskToAgent lists valid IDs for an unknown forced agent", () => {
  const graph = createResourceGraph(createConfig());
  const report = createReport();

  assert.throws(
    () => routeTaskToAgent({
      graph,
      report,
      projectRoot: process.cwd(),
      forcedAgentId: "missing-agent",
      riskLevel: "low",
      complexityLevel: "simple",
    }),
    /Unknown agent override: missing-agent\. Valid agent IDs: manual-handoff, codex, claude-code, copilot/,
  );
});

function createConfig(): ResourceConfig {
  return {
    version: "0.3",
    nodes: [
      {
        id: "local-dev-node",
        displayName: "Local Dev Node",
        accessMode: "local",
        resourceRoles: ["execution", "agent-surface"],
        connection: { type: "local" },
        capabilities: ["git", "shell", "filesystem", "node", "worktree"],
      },
    ],
    models: [],
    modelRuntimes: [],
    harnesses: [
      {
        id: "manual-handoff-harness",
        displayName: "Manual",
        mode: "manual",
        toolControlLevel: "none",
        editBehavior: "none",
        approvalIntegration: true,
        sandboxing: "devlab-guarded",
      },
      {
        id: "bundled-cli-harness",
        displayName: "Bundled CLI",
        mode: "assisted",
        toolControlLevel: "limited",
        editBehavior: "patch",
        approvalIntegration: true,
        sandboxing: "devlab-guarded",
      },
    ],
    providerServices: [],
    agents: [
      {
        id: "manual-handoff",
        displayName: "Manual Handoff",
        provider: "manual",
        capabilities: ["basic-code"],
        costTier: "free",
        riskAllowance: ["low", "medium", "high", "critical"],
        controllability: "manual",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "manual-handoff-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
          manualSurface: true,
        },
      },
      {
        id: "codex",
        displayName: "Codex",
        provider: "OpenAI",
        capabilities: ["basic-code", "testing", "typescript"],
        costTier: "medium",
        riskAllowance: ["low", "medium"],
        controllability: "high",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "bundled-cli-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
        },
      },
      {
        id: "claude-code",
        displayName: "Claude Code",
        provider: "Anthropic",
        capabilities: ["basic-code", "architecture", "review", "testing"],
        costTier: "high",
        riskAllowance: ["low", "medium", "high", "critical"],
        controllability: "high",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "bundled-cli-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
        },
      },
      {
        id: "copilot",
        displayName: "Copilot",
        provider: "GitHub",
        capabilities: ["basic-code", "small-edits"],
        costTier: "low",
        riskAllowance: ["low", "medium"],
        controllability: "limited",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "bundled-cli-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
        },
      },
    ],
  };
}

function createReport(agentOverrides: Record<string, DoctorReport["agents"][number]["status"]> = {}): DoctorReport {
  const now = new Date().toISOString();
  return {
    generatedAt: now,
    nodes: [{
      id: "local-dev-node",
      resourceType: "node",
      status: "available",
      summary: "local ok",
      checkedAt: now,
    }],
    models: [],
    modelRuntimes: [],
    harnesses: [
      {
        id: "manual-handoff-harness",
        resourceType: "harness",
        status: "available",
        summary: "manual ok",
        checkedAt: now,
      },
      {
        id: "bundled-cli-harness",
        resourceType: "harness",
        status: "available",
        summary: "cli ok",
        checkedAt: now,
      },
    ],
    providerServices: [],
    agents: ["manual-handoff", "codex", "claude-code", "copilot"].map((id) => ({
      id,
      resourceType: "agent" as const,
      status: agentOverrides[id] ?? "available",
      summary: `${id} ok`,
      checkedAt: now,
    })),
  };
}
