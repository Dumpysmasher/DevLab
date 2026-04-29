import os from "node:os";
import path from "node:path";
import { ensureDir } from "./fs.js";

export function getDevlabHome(): string {
  const home = process.env.HOME || process.env.USERPROFILE || os.homedir();
  return path.join(home, ".devlab");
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

export function getConfigRoot(): string {
  return path.join(getDevlabHome(), "config");
}

export function getResourceStatusRoot(): string {
  return path.join(getDevlabHome(), "resource-status");
}

export function getNodeStatusRoot(): string {
  return path.join(getDevlabHome(), "node-status");
}

export function getAgentStatusRoot(): string {
  return path.join(getDevlabHome(), "agent-status");
}

export function getRuntimeStatusRoot(): string {
  return path.join(getDevlabHome(), "runtime-status");
}

export function getHarnessStatusRoot(): string {
  return path.join(getDevlabHome(), "harness-status");
}

export function getProviderStatusRoot(): string {
  return path.join(getDevlabHome(), "provider-status");
}

export function getResourceConfigPath(): string {
  return path.join(getConfigRoot(), "resources.local.json");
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
    getConfigRoot(),
    getTasksRoot(),
    getWorktreesRoot(),
    getStateRoot(),
    getResourceStatusRoot(),
    getNodeStatusRoot(),
    getAgentStatusRoot(),
    getRuntimeStatusRoot(),
    getHarnessStatusRoot(),
    getProviderStatusRoot(),
    path.join(getDevlabHome(), "logs"),
    path.join(getDevlabHome(), "approvals"),
  ]) {
    ensureDir(dirPath);
  }
}
