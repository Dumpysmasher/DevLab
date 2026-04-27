import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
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

  const taskOutput = runCli(["task", "Update src/index.js"], repoDir, sandbox.home);
  const taskId = extractTaskId(taskOutput);
  const taskDir = path.join(sandbox.home, ".devlab", "tasks", taskId);
  const session = readJson(path.join(taskDir, "task-session.json"));

  appendFileSync(path.join(session.worktree_path, "src", "index.js"), "export const y = 2;\n", "utf8");
  appendFileSync(
    path.join(taskDir, "manual-result.md"),
    `\n{"runner_id":"manual-handoff-v0.1","status":"done","summary":"Updated src/index.js"}\n`,
    "utf8",
  );

  runCli(["handoff", "submit", taskId], repoDir, sandbox.home);

  const record = readJson(path.join(taskDir, "execution-record.json"));
  const markers = readFileSync(markerFile, "utf8").trim().split("\n").filter(Boolean);

  assert.equal(record.final_status, "success_with_warnings");
  assert.deepEqual(markers.sort(), ["build", "lint", "test", "typecheck"]);
  assert.equal(record.quality_gates.find((gate: { name: string }) => gate.name === "diff_required")?.status, "passed");
  assert(record.files_changed.includes("src/index.js"));
  assert(!record.files_changed.includes("rc/index.js"));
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

  const taskOutput = runCli(["task", "Update src/index.js"], repoDir, sandbox.home);
  const taskId = extractTaskId(taskOutput);
  const taskDir = path.join(sandbox.home, ".devlab", "tasks", taskId);
  const session = readJson(path.join(taskDir, "task-session.json"));

  appendFileSync(path.join(session.worktree_path, "src", "index.js"), "export const y = 2;\n", "utf8");
  appendFileSync(
    path.join(taskDir, "manual-result.md"),
    `\n{"runner_id":"manual-handoff-v0.1","status":"done","summary":"Updated src/index.js"}\n`,
    "utf8",
  );

  runCli(["handoff", "submit", taskId], repoDir, sandbox.home);

  const record = readJson(path.join(taskDir, "execution-record.json"));

  assert.equal(record.final_status, "failed");
  assert.equal(record.quality_gates.find((gate: { name: string }) => gate.name === "test")?.status, "failed");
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
