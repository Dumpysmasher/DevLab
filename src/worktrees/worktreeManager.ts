import path from "node:path";
import { fileExists } from "../core/fs.js";
import { ensureDir } from "../core/fs.js";
import { getWorktreesRoot } from "../core/paths.js";
import { assertCommandSucceeded, runProgram } from "../core/process.js";
import type { RepoInfo } from "../core/repo.js";

export interface WorktreeResult {
  branchName: string;
  worktreePath: string;
}

export function createTaskWorktree(args: {
  repo: RepoInfo;
  taskId: string;
  slug: string;
  allowDirty: boolean;
}): WorktreeResult {
  const { repo, taskId, slug, allowDirty } = args;

  if (repo.dirty && !allowDirty) {
    throw new Error(
      "The active repository has uncommitted changes. Re-run with --allow-dirty if you want DevLab to proceed.",
    );
  }

  const branchName = `devlab/${taskId}-${slug}`;
  const worktreePath = path.join(getWorktreesRoot(), repo.name, `${taskId}-${slug}`);

  if (fileExists(worktreePath)) {
    throw new Error(`Worktree path already exists: ${worktreePath}`);
  }

  ensureDir(path.dirname(worktreePath));

  assertCommandSucceeded(
    runProgram("git", ["worktree", "add", "-b", branchName, worktreePath, "HEAD"], repo.root),
    "Failed to create the task worktree.",
  );

  return { branchName, worktreePath };
}
