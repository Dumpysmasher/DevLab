import path from "node:path";
import { assertCommandSucceeded, runProgram } from "./process.js";

export interface RepoInfo {
  root: string;
  name: string;
  branch: string;
  dirty: boolean;
  gitStatus: string;
}

export function getRepoInfo(cwd: string): RepoInfo {
  const root = assertCommandSucceeded(
    runProgram("git", ["rev-parse", "--show-toplevel"], cwd),
    "Failed to detect the active git repository.",
  ).stdout.trim();

  const branch = assertCommandSucceeded(
    runProgram("git", ["rev-parse", "--abbrev-ref", "HEAD"], root),
    "Failed to read the current git branch.",
  ).stdout.trim();

  const gitStatus = assertCommandSucceeded(
    runProgram("git", ["status", "--short", "--branch"], root),
    "Failed to read git status.",
  ).stdout.trim();

  const dirty = assertCommandSucceeded(
    runProgram("git", ["status", "--porcelain"], root),
    "Failed to inspect git dirtiness.",
  ).stdout.trim().length > 0;

  return {
    root,
    name: path.basename(root),
    branch,
    dirty,
    gitStatus,
  };
}

export function getGitDiffSummary(cwd: string): string {
  const result = runProgram("git", ["diff", "--stat", "HEAD"], cwd);
  return result.exitCode === 0 ? result.stdout.trim() : "";
}

export function getGitDiff(cwd: string): string {
  const result = runProgram("git", ["diff", "--no-ext-diff", "HEAD"], cwd);
  return result.exitCode === 0 ? result.stdout.trim() : "";
}

export function getGitStatus(cwd: string): string {
  const result = assertCommandSucceeded(
    runProgram("git", ["status", "--short", "--branch"], cwd),
    "Failed to read git status.",
  );
  return result.stdout.trim();
}

export function getChangedFiles(cwd: string): string[] {
  const statusResult = assertCommandSucceeded(
    runProgram("git", ["status", "--porcelain"], cwd),
    "Failed to read changed files from git status.",
  );
  const diffResult = assertCommandSucceeded(
    runProgram("git", ["diff", "--name-only", "HEAD"], cwd),
    "Failed to read changed files from git diff.",
  );

  const fromStatus = statusResult.stdout
    .split("\n")
    .map((line) => line.replace(/\r$/, ""))
    .filter((line) => line.trim().length > 0)
    .map(parseStatusPath);

  const fromDiff = diffResult.stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return [...new Set([...fromStatus, ...fromDiff])];
}

export function hasUnmergedChanges(cwd: string): boolean {
  const result = assertCommandSucceeded(
    runProgram("git", ["status", "--porcelain"], cwd),
    "Failed to inspect worktree state.",
  );

  return result.stdout
    .split("\n")
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .some((line) => {
      const status = line.slice(0, 2);
      return /U|AA|DD/.test(status);
    });
}

function parseStatusPath(line: string): string {
  const body = line.slice(3).trim();
  const renameIndex = body.lastIndexOf(" -> ");

  if (renameIndex >= 0) {
    return body.slice(renameIndex + 4).trim();
  }

  return body;
}
