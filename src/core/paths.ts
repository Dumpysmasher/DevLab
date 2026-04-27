import os from "node:os";
import path from "node:path";
import { ensureDir } from "./fs.js";

export function getDevlabHome(): string {
  return path.join(os.homedir(), ".devlab");
}

export function getTasksRoot(): string {
  return path.join(getDevlabHome(), "tasks");
}

export function getWorktreesRoot(): string {
  return path.join(getDevlabHome(), "worktrees");
}

export function getStateRoot(): string {
  return path.join(getDevlabHome(), "state");
}

export function getTaskDir(taskId: string): string {
  return path.join(getTasksRoot(), taskId);
}

export function getCurrentTaskPath(): string {
  return path.join(getStateRoot(), "current-task.json");
}

export function ensureDevlabDirs(): void {
  for (const dirPath of [
    getDevlabHome(),
    getTasksRoot(),
    getWorktreesRoot(),
    getStateRoot(),
    path.join(getDevlabHome(), "logs"),
    path.join(getDevlabHome(), "approvals"),
  ]) {
    ensureDir(dirPath);
  }
}
