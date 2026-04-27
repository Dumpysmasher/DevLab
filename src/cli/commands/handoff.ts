import { loadProjectAdapter } from "../../core/config.js";
import { ensureDevlabDirs } from "../../core/paths.js";
import { getChangedFiles, getGitDiff, getGitDiffSummary, getGitStatus } from "../../core/repo.js";
import { runConfiguredChecks } from "../../checks/checkRunner.js";
import { buildQualityGateResults, shouldExecuteProjectChecks } from "../../checks/qualityGates.js";
import { persistRunnerOutput, readManualRunnerOutput } from "../../runners/manualHandoffRunner.js";
import { buildExecutionRecord, writeSummary } from "../../records/executionRecord.js";
import {
  loadTaskPacket,
  loadTaskSession,
  saveExecutionRecord,
  saveTaskPacket,
} from "../../tasks/taskStore.js";
import type { RunnerStatus } from "../../core/types.js";

export async function runHandoffCommand(args: string[]): Promise<void> {
  const [subcommand, taskId, ...rest] = args;
  if (subcommand !== "submit" || !taskId) {
    throw new Error("Usage: devlab handoff submit <task-id> [--file <path> | --paste] [--status <status>]");
  }

  ensureDevlabDirs();

  const filePath = readFlagValue(rest, "--file");
  const paste = rest.includes("--paste");
  const fallbackStatus = (readFlagValue(rest, "--status") as RunnerStatus | undefined) ?? "success";
  const stdinText = paste ? await readStdIn() : undefined;
  const session = loadTaskSession(taskId);
  const taskPacket = loadTaskPacket(taskId);
  const project = loadProjectAdapter(session.worktree_path);
  const runnerOutput = readManualRunnerOutput({
    defaultResultPath: session.result_template_path,
    filePath,
    stdinText,
    fallbackStatus,
  });

  persistRunnerOutput(session.runner_output_path, runnerOutput.rawText);

  const changedFiles = getChangedFiles(session.worktree_path);
  const gitStatus = getGitStatus(session.worktree_path);
  const gitDiffStat = getGitDiffSummary(session.worktree_path);
  const gitDiff = getGitDiff(session.worktree_path);
  const qualityGates = buildQualityGateResults({
    cwd: session.worktree_path,
    changedFiles,
    gitDiff,
    runnerStatus: runnerOutput.parsedResult.status,
    taskPacket,
  });
  const shouldRunChecks = shouldExecuteProjectChecks(runnerOutput.parsedResult.status);
  const commandChecks = runConfiguredChecks(project.adapter, session.worktree_path, {
    execute: shouldRunChecks,
    skipReason: `Skipped because runner status was ${runnerOutput.parsedResult.status}.`,
  });
  const checks = [...qualityGates, ...commandChecks];
  const executionRecord = buildExecutionRecord({
    taskPacket,
    session,
    runnerOutput,
    changedFiles,
    checks,
    gitStatus,
    gitDiffStat,
    gitDiff,
  });

  saveExecutionRecord(taskId, executionRecord);
  writeSummary(taskPacket, session, executionRecord);

  taskPacket.status = executionRecord.final_status === "success" ? "completed" : executionRecord.final_status === "cancelled"
    ? "cancelled"
    : executionRecord.final_status === "blocked"
      ? "blocked"
      : "failed";
  taskPacket.updated_at = new Date().toISOString();
  saveTaskPacket(taskId, taskPacket);

  console.log(`Recorded manual handoff result for ${taskId}`);
  console.log(`Execution record: ${session.execution_record_path}`);
  console.log(`Summary: ${session.summary_path}`);
  console.log(`Final status: ${executionRecord.final_status}`);
}

function readFlagValue(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  if (index < 0) {
    return undefined;
  }

  const value = args[index + 1];
  if (!value || value.startsWith("--")) {
    throw new Error(`Missing value for ${flag}`);
  }

  return value;
}

async function readStdIn(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}
