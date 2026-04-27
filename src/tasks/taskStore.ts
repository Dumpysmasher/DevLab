import path from "node:path";
import { fileExists, readJsonFile, writeJsonFile } from "../core/fs.js";
import { getCurrentTaskPath, getTaskDir } from "../core/paths.js";
import type { ContextBundle, ExecutionRecord, TaskPacket, TaskSession } from "../core/types.js";

export function createTaskSession(session: TaskSession): void {
  writeJsonFile(path.join(session.task_dir, "task-session.json"), session);
  writeJsonFile(getCurrentTaskPath(), {
    task_id: session.task_id,
    task_dir: session.task_dir,
    updated_at: new Date().toISOString(),
  });
}

export function loadTaskSession(taskId: string): TaskSession {
  return readJsonFile<TaskSession>(path.join(getTaskDir(taskId), "task-session.json"));
}

export function loadTaskPacket(taskId: string): TaskPacket {
  return readJsonFile<TaskPacket>(path.join(getTaskDir(taskId), "task-packet.json"));
}

export function saveTaskPacket(taskId: string, taskPacket: TaskPacket): void {
  writeJsonFile(path.join(getTaskDir(taskId), "task-packet.json"), taskPacket);
}

export function saveContextBundle(taskId: string, contextBundle: ContextBundle): void {
  writeJsonFile(path.join(getTaskDir(taskId), "context-bundle.json"), contextBundle);
}

export function saveExecutionRecord(taskId: string, executionRecord: ExecutionRecord): void {
  writeJsonFile(path.join(getTaskDir(taskId), "execution-record.json"), executionRecord);
}

export function loadExecutionRecord(taskId: string): ExecutionRecord | null {
  const recordPath = path.join(getTaskDir(taskId), "execution-record.json");
  return fileExists(recordPath) ? readJsonFile<ExecutionRecord>(recordPath) : null;
}

export function getCurrentTaskId(): string | null {
  const statePath = getCurrentTaskPath();
  if (!fileExists(statePath)) {
    return null;
  }

  const state = readJsonFile<{ task_id?: string }>(statePath);
  return state.task_id ?? null;
}
