import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { runDoctorCommand } from "./doctor.js";

test("runDoctorCommand reports resource graph source and agent health", async () => {
  const sandbox = createSandbox();
  const repoDir = createRepo(sandbox.repo);
  writeDefaultResourceConfig(sandbox.home);

  const output = await captureDoctorOutput(repoDir, sandbox.home);

  assert.match(output, /Project/);
  assert.match(output, /Resources/);
  assert.match(output, /source: explicit/);
  assert.match(output, /manual-handoff: available/);
});

test("runDoctorCommand prefers npm.cmd over a broken bare npm file on Windows", async () => {
  if (process.platform !== "win32") {
    return;
  }

  const sandbox = createSandbox();
  const repoDir = createRepo(sandbox.repo);
  writeDefaultResourceConfig(sandbox.home);
  const binDir = mkdtempSync(path.join(os.tmpdir(), "devlab-doctor-bin-"));
  writeFileSync(path.join(binDir, "npm"), "not an executable shim\r\n", "utf8");
  writeFileSync(path.join(binDir, "npm.cmd"), "@echo off\r\necho 10.9.3\r\n", "utf8");

  const output = await captureDoctorOutput(repoDir, sandbox.home, {
    PATH: `${binDir}${path.delimiter}${process.env.PATH ?? ""}`,
    PATHEXT: ".COM;.EXE;.BAT;.CMD;.PS1",
  });

  assert.match(output, /Project/);
});

function createSandbox(): { home: string; repo: string } {
  const root = mkdtempSync(path.join(os.tmpdir(), "devlab-doctor-"));
  const home = path.join(root, "home");
  const repo = path.join(root, "repo");
  mkdirSync(home, { recursive: true });
  mkdirSync(repo, { recursive: true });
  return { home, repo };
}

function createRepo(dir: string): string {
  writeFileSync(path.join(dir, "README.md"), "# Doctor Repo\n", "utf8");
  execFileSync("git", ["init", "-b", "main"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["config", "user.email", "devlab@example.com"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["config", "user.name", "DevLab"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["add", "."], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", "init"], { cwd: dir, stdio: "ignore" });
  return dir;
}

function writeDefaultResourceConfig(home: string): void {
  const configDir = path.join(home, ".devlab", "config");
  mkdirSync(configDir, { recursive: true });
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
    agents: [{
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
    }],
  }, null, 2)}\n`, "utf8");
}

async function captureDoctorOutput(cwd: string, home: string, env?: Partial<NodeJS.ProcessEnv>): Promise<string> {
  const originalCwd = process.cwd();
  const logs: string[] = [];
  const originalLog = console.log;
  const originalEnv = { ...process.env };

  try {
    process.chdir(cwd);
    process.env.HOME = home;
    Object.assign(process.env, env ?? {});
    console.log = (...args: unknown[]) => {
      logs.push(args.map((entry) => String(entry)).join(" "));
    };
    await runDoctorCommand();
  } finally {
    console.log = originalLog;
    restoreProcessEnv(originalEnv);
    process.chdir(originalCwd);
  }

  return logs.join("\n");
}

function restoreProcessEnv(previous: NodeJS.ProcessEnv): void {
  for (const key of Object.keys(process.env)) {
    if (!(key in previous)) {
      delete process.env[key];
    }
  }

  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}
