import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { buildQualityGateResults } from "./qualityGates.js";
import type { TaskPacket } from "../core/types.js";

test("diff-required fails when runner reports success without changes", () => {
  const gates = buildQualityGateResults({
    cwd: createCleanGitRepo(),
    changedFiles: [],
    gitDiff: "",
    runnerStatus: "success",
    taskPacket: createTaskPacketStub("Implement a feature"),
  });

  assert.equal(gates.find((gate) => gate.name === "diff_required")?.status, "failed");
});

test("forbidden path gate fails for secret-bearing files", () => {
  const gates = buildQualityGateResults({
    cwd: createCleanGitRepo(),
    changedFiles: [".env.local", "src/index.ts"],
    gitDiff: "diff --git",
    runnerStatus: "success",
    taskPacket: createTaskPacketStub("Implement a feature"),
  });

  assert.equal(gates.find((gate) => gate.name === "forbidden_paths")?.status, "failed");
});

test("secret scan fails for obvious key material in diff", () => {
  const gates = buildQualityGateResults({
    cwd: createCleanGitRepo(),
    changedFiles: ["src/index.ts"],
    gitDiff: '+ const apiKey = "sk-abcdefghijklmnopqrstuvwxyz123456";',
    runnerStatus: "success",
    taskPacket: createTaskPacketStub("Implement a feature"),
  });

  assert.equal(gates.find((gate) => gate.name === "secret_scan")?.status, "failed");
});

function createCleanGitRepo(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "devlab-gates-"));
  execFileSync("git", ["init", "-b", "main"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["config", "user.email", "devlab@example.com"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["config", "user.name", "DevLab"], { cwd: dir, stdio: "ignore" });
  mkdirSync(path.join(dir, "src"));
  writeFileSync(path.join(dir, "src", "index.ts"), "export const value = 1;\n", "utf8");
  execFileSync("git", ["add", "."], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", "init"], { cwd: dir, stdio: "ignore" });
  return dir;
}

function createTaskPacketStub(goal: string): TaskPacket {
  return {
    task_id: "task-1",
    title: goal,
    raw_user_request: goal,
    active_project_root: "/repo",
    goal,
    risk_level: "low",
    complexity_level: "simple",
    architecture_mode: false,
    execution_mode: "assisted_execution",
    required_capabilities: [],
    selected_agents: ["manual-handoff"],
    selected_node: "local",
    allowed_tools: ["shell"],
    approval_gates: [],
    test_plan: [],
    fallback_plan: "",
    status: "created",
    created_at: new Date().toISOString(),
  };
}
