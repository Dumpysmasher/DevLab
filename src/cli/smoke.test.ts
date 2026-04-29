import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

test("smoke: normal diff passes gates, checks run, and changed file path is preserved", async () => {
  const sandbox = createSandbox();
  const markerFile = path.join(sandbox.home, "markers.log");
  const repoDir = createRepo({
    root: sandbox.repo,
    projectJson: {
      name: "smoke-repo",
      commands: {
        test: markerCommand(markerFile, "test"),
        lint: markerCommand(markerFile, "lint"),
        build: markerCommand(markerFile, "build"),
        typecheck: markerCommand(markerFile, "typecheck"),
      },
    },
  });
  writeResourceConfig(sandbox.home);

  const taskOutput = runCli(["task", "Update src/index.js"], repoDir, sandbox.home);
  const taskId = extractTaskId(taskOutput);
  const taskDir = path.join(sandbox.home, ".devlab", "tasks", taskId);
  const session = readJson(path.join(taskDir, "task-session.json"));

  appendFileSync(path.join(session.worktree_path, "src", "index.js"), "export const y = 2;\n", "utf8");
  appendFileSync(
    path.join(taskDir, "manual-result.md"),
    `\n{"runner_id":"manual-handoff-v0.3","status":"done","summary":"Updated src/index.js"}\n`,
    "utf8",
  );

  runCli(["handoff", "submit", taskId], repoDir, sandbox.home);

  const record = readJson(path.join(taskDir, "execution-record.json"));
  const markers = readFileSync(markerFile, "utf8").trim().split(/\r?\n|\\n/).filter(Boolean);

  assert.equal(record.final_status, "success_with_warnings");
  assert.deepEqual(markers.sort(), ["build", "lint", "test", "typecheck"]);
  assert.equal(record.quality_gates.find((gate: { name: string }) => gate.name === "diff_required")?.status, "passed");
  assert(record.files_changed.includes("src/index.js"));
  assert(!record.files_changed.includes("rc/index.js"));
  assert.equal(record.selected_execution_node, "local-dev-node");
  assert.equal(record.selected_agent, "manual-handoff");
});

test("smoke: failing configured test fails handoff submission", async () => {
  const sandbox = createSandbox();
  const markerFile = path.join(sandbox.home, "markers.log");
  const repoDir = createRepo({
    root: sandbox.repo,
    projectJson: {
      name: "smoke-repo-fail",
      commands: {
        test: failingMarkerCommand(markerFile, "test"),
        lint: markerCommand(markerFile, "lint"),
        build: markerCommand(markerFile, "build"),
        typecheck: markerCommand(markerFile, "typecheck"),
      },
    },
  });
  writeResourceConfig(sandbox.home);

  const taskOutput = runCli(["task", "Update src/index.js"], repoDir, sandbox.home);
  const taskId = extractTaskId(taskOutput);
  const taskDir = path.join(sandbox.home, ".devlab", "tasks", taskId);
  const session = readJson(path.join(taskDir, "task-session.json"));

  appendFileSync(path.join(session.worktree_path, "src", "index.js"), "export const y = 2;\n", "utf8");
  appendFileSync(
    path.join(taskDir, "manual-result.md"),
    `\n{"runner_id":"manual-handoff-v0.3","status":"done","summary":"Updated src/index.js"}\n`,
    "utf8",
  );

  runCli(["handoff", "submit", taskId], repoDir, sandbox.home);

  const record = readJson(path.join(taskDir, "execution-record.json"));

  assert.equal(record.final_status, "failed");
  assert.equal(record.quality_gates.find((gate: { name: string }) => gate.name === "test")?.status, "failed");
});

test("smoke: invalid --agent lists valid IDs from the loaded resource graph", () => {
  const sandbox = createSandbox();
  const repoDir = createRepo({
    root: sandbox.repo,
    projectJson: {
      name: "smoke-repo-agents",
      commands: {},
    },
  });
  writeResourceConfig(sandbox.home, true);

  assert.throws(
    () => runCli(["task", "Update src/index.js", "--agent", "missing"], repoDir, sandbox.home),
    /Unknown agent override: missing\. Valid agent IDs: manual-handoff, codex, copilot/,
  );
});

function createSandbox(): { root: string; home: string; repo: string } {
  const root = mkdtempSync(path.join(os.tmpdir(), "devlab-smoke-"));
  const home = path.join(root, "home");
  const repo = path.join(root, "repo");
  mkdirSync(home, { recursive: true });
  mkdirSync(repo, { recursive: true });
  return { root, home, repo };
}

function createRepo(args: { root: string; projectJson: object }): string {
  mkdirSync(path.join(args.root, ".dev"), { recursive: true });
  mkdirSync(path.join(args.root, "src"), { recursive: true });
  writeFileSync(path.join(args.root, "README.md"), "# Smoke Repo\n", "utf8");
  writeFileSync(path.join(args.root, "src", "index.js"), "export const x = 1;\n", "utf8");
  writeFileSync(path.join(args.root, ".dev", "project.json"), `${JSON.stringify(args.projectJson, null, 2)}\n`, "utf8");
  execFileSync("git", ["init", "-b", "main"], { cwd: args.root, stdio: "ignore" });
  execFileSync("git", ["config", "user.email", "devlab@example.com"], { cwd: args.root, stdio: "ignore" });
  execFileSync("git", ["config", "user.name", "DevLab"], { cwd: args.root, stdio: "ignore" });
  execFileSync("git", ["add", "."], { cwd: args.root, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", "init"], { cwd: args.root, stdio: "ignore" });
  return args.root;
}

function writeResourceConfig(home: string, includeExtraAgents = false): void {
  const configDir = path.join(home, ".devlab", "config");
  mkdirSync(configDir, { recursive: true });
  const agents = [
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
  ];

  if (includeExtraAgents) {
    agents.push(
      {
        id: "codex",
        displayName: "Codex",
        provider: "OpenAI",
        capabilities: ["basic-code", "testing"],
        costTier: "medium",
        riskAllowance: ["low", "medium", "high"],
        controllability: "high",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "manual-handoff-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
          manualSurface: false,
        },
      },
      {
        id: "copilot",
        displayName: "Copilot",
        provider: "GitHub",
        capabilities: ["basic-code"],
        costTier: "low",
        riskAllowance: ["low", "medium"],
        controllability: "limited",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "manual-handoff-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
          manualSurface: false,
        },
      },
    );
  }

  writeFileSync(path.join(configDir, "resources.local.json"), `${JSON.stringify({
    version: "0.3",
    nodes: [{
      id: "local-dev-node",
      displayName: "Local Dev Node",
      accessMode: "local",
      resourceRoles: ["execution", "agent-surface"],
      connection: { type: "local" },
      capabilities: ["git", "shell", "filesystem", "node", "worktree"],
    }],
    models: [],
    modelRuntimes: [],
    harnesses: [{
      id: "manual-handoff-harness",
      displayName: "Manual",
      mode: "manual",
      toolControlLevel: "none",
      editBehavior: "none",
      approvalIntegration: true,
      sandboxing: "devlab-guarded",
    }],
    providerServices: [],
    agents,
  }, null, 2)}\n`, "utf8");
}

function runCli(args: string[], cwd: string, home: string): string {
  const tsxPath = path.resolve(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
  const cliEntry = path.resolve(process.cwd(), "src", "cli", "index.ts");
  return execFileSync(process.execPath, [tsxPath, cliEntry, ...args], {
    cwd,
    env: { ...process.env, HOME: home },
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
}

function extractTaskId(output: string): string {
  const match = output.match(/Created task (\S+)/);
  assert(match, `Task id was not found in CLI output:\n${output}`);
  return match[1];
}

function readJson(filePath: string): any {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function markerCommand(markerFile: string, label: string): string {
  const script = `require('fs').appendFileSync(${JSON.stringify(markerFile)}, ${JSON.stringify(`${label}\n`)})`;
  return `node -e ${JSON.stringify(script)}`;
}

function failingMarkerCommand(markerFile: string, label: string): string {
  const script = `require('fs').appendFileSync(${JSON.stringify(markerFile)}, ${JSON.stringify(`${label}\n`)}); process.exit(1)`;
  return `node -e ${JSON.stringify(script)}`;
}
