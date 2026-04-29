import path from "node:path";
import { writeTextFile } from "../core/fs.js";
import type {
  CheckResult,
  ExecutionRecord,
  FinalStatus,
  RunnerResult,
  TaskPacket,
  TaskSession,
} from "../core/types.js";

export function determineFinalStatus(runnerResult: RunnerResult, checks: CheckResult[]): FinalStatus {
  if (runnerResult.status === "cancelled") {
    return "cancelled";
  }

  if (runnerResult.status.startsWith("blocked_")) {
    return "blocked";
  }

  if (runnerResult.status === "failed") {
    return "failed";
  }

  const failedChecks = checks.filter((check) => check.status === "failed");
  if (failedChecks.length > 0) {
    return "failed";
  }

  if (runnerResult.status === "partial_success") {
    return "partial_success";
  }

  const warningChecks = checks.filter((check) => check.status === "skipped");
  if (warningChecks.length > 0 || runnerResult.status === "done") {
    return "success_with_warnings";
  }

  return "success";
}

export function buildExecutionRecord(args: {
  taskPacket: TaskPacket;
  session: TaskSession;
  runnerOutput: {
    source: "task-file" | "external-file" | "stdin";
    sourcePath?: string;
    rawText: string;
    parsedResult: RunnerResult;
  };
  changedFiles: string[];
  checks: CheckResult[];
  gitStatus: string;
  gitDiffStat: string;
  gitDiff: string;
}): ExecutionRecord {
  const { taskPacket, session, runnerOutput, changedFiles, checks, gitStatus, gitDiffStat, gitDiff } = args;
  const runnerResult = runnerOutput.parsedResult;
  const finalStatus = determineFinalStatus(runnerResult, checks);

  return {
    task_id: taskPacket.task_id,
    task_summary: taskPacket.title,
    start_time: taskPacket.created_at,
    end_time: new Date().toISOString(),
    active_project: session.project_root,
    branch: session.branch_name,
    worktree_path: session.worktree_path,
    git_status: gitStatus,
    git_diff_stat: gitDiffStat,
    git_diff: gitDiff,
    selected_execution_node: taskPacket.selected_execution_node,
    selected_agent: runnerResult.agent_id ?? taskPacket.selected_agent,
    selected_model_runtime: taskPacket.selected_model_runtime,
    selected_model: taskPacket.selected_model,
    selected_harness: taskPacket.selected_harness,
    selected_provider_service: taskPacket.selected_provider_service,
    assigned_roles: taskPacket.assigned_roles,
    routing_manager_backend: "deterministic",
    routing_proposal: taskPacket.routing_proposal,
    validator_result: taskPacket.validator_result,
    dependency_status_snapshot: taskPacket.dependency_status_snapshot,
    fallbacks_used: taskPacket.fallback_plan.filter((entry) => entry.targetType === "agent" || entry.targetType === "manualPath"),
    degraded_mode_used: taskPacket.validator_result.status === "accepted-with-warnings",
    approval_status: taskPacket.validator_result.requiredApprovals.length > 0 ? "required" : "not-required",
    tools_used: ["shell", "git", "filesystem", "manual-handoff"],
    files_changed: dedupe(changedFiles),
    commands_run: dedupe([...(runnerResult.commands_run ?? []), ...checks.map((check) => check.command)]),
    tests_run: checks.map((check) => ({
      command: check.command || check.name,
      status: check.status,
      duration_ms: check.duration_ms,
      output_summary: check.output_summary,
    })),
    approvals_requested: runnerResult.approvals_requested ?? [],
    approvals_granted: [],
    failures_encountered: [
      ...(runnerResult.errors ?? []),
      ...checks.filter((check) => check.status === "failed").flatMap(mapFailedCheckToFailures),
    ],
    final_status: finalStatus,
    summary_of_changes: runnerResult.summary,
    known_risks: runnerResult.known_risks ?? [],
    follow_up_notes: (runnerResult.follow_up_recommendations ?? []).join("\n"),
    runner_output: {
      source: runnerOutput.source,
      source_path: runnerOutput.sourcePath,
      prompt_path: session.prompt_path,
      raw_text: runnerOutput.rawText,
      parsed_result: runnerResult,
    },
    quality_gates: checks,
  };
}

export function writeSummary(taskPacket: TaskPacket, session: TaskSession, executionRecord: ExecutionRecord): void {
  const checkLines = executionRecord.quality_gates && executionRecord.quality_gates.length > 0
    ? executionRecord.quality_gates
        .map((check) => {
          const commandPart = check.command ? `: \`${check.command}\`` : "";
          return `- ${check.status.toUpperCase()} ${check.name}${commandPart} - ${check.output_summary}`;
        })
        .join("\n")
    : "- No configured checks were run.";

  const changedFiles = executionRecord.files_changed && executionRecord.files_changed.length > 0
    ? executionRecord.files_changed.map((file) => `- ${file}`).join("\n")
    : "- No tracked file changes detected.";

  const risks = executionRecord.known_risks && executionRecord.known_risks.length > 0
    ? executionRecord.known_risks.map((risk) => `- ${risk}`).join("\n")
    : "- None reported.";

  const followUp = executionRecord.follow_up_notes
    ? executionRecord.follow_up_notes
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `- ${line}`)
        .join("\n")
    : "- None.";

  const summary = `# ${taskPacket.task_id}: ${taskPacket.title}

Status: ${executionRecord.final_status}
Branch: ${session.branch_name}
Worktree: ${session.worktree_path}
Agent: ${executionRecord.selected_agent ?? "manual-handoff"}
Execution Node: ${executionRecord.selected_execution_node ?? "unknown"}
Prompt: ${session.prompt_path}
Runner Output: ${session.runner_output_path}

## Summary

${executionRecord.summary_of_changes ?? "No summary was returned."}

## Routing

${taskPacket.routing_summary ?? "No routing summary recorded."}

Validator: ${executionRecord.validator_result?.status ?? "unknown"}

## Changed Files

${changedFiles}

## Git Diff Stat

${executionRecord.git_diff_stat ? `\`\`\`\n${executionRecord.git_diff_stat}\n\`\`\`` : "No git diff stat captured."}

## Checks

${checkLines}

## Known Risks

${risks}

## Follow Up

${followUp}
`;

  writeTextFile(path.join(session.task_dir, "summary.md"), summary);
}

function dedupe(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function mapFailedCheckToFailures(check: CheckResult): string[] {
  if (check.name === "secret_scan") {
    return ["secret_redaction_required"];
  }
  if (check.name === "worktree_state") {
    return ["dirty_worktree"];
  }
  if (check.name === "forbidden_paths") {
    return ["unsafe_action_blocked"];
  }
  if (check.name === "diff_required") {
    return ["missing_diff"];
  }

  return [`${check.name}_failed`];
}
