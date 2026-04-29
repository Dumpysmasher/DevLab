import path from "node:path";
import { fileExists, readTextFile, writeTextFile } from "../core/fs.js";
import type { ContextBundle, RunnerResult, TaskPacket, TaskSession } from "../core/types.js";

export const RESULT_MARKER = "<!-- DEVLAB_RESULT_START -->";

export interface ManualRunnerOutput {
  source: "task-file" | "external-file" | "stdin";
  sourcePath?: string;
  rawText: string;
  parsedResult: RunnerResult;
}

export function buildManualHandoffPrompt(args: {
  taskPacket: TaskPacket;
  contextBundle: ContextBundle;
  session: Pick<TaskSession, "branch_name" | "worktree_path" | "task_dir" | "selected_agent_id" | "selected_execution_node_id">;
}): string {
  const { taskPacket, contextBundle, session } = args;
  const commandList = Object.entries(contextBundle.commands ?? {})
    .map(([name, command]) => `- ${name}: \`${command}\``)
    .join("\n");
  const selectedAgent = taskPacket.selected_agent_details?.[0];
  const selectedAvailability = taskPacket.agent_availability?.find((entry) => entry.agent_id === selectedAgent?.agent_id);

  return `# DevLab Manual Handoff

You are working inside this isolated git worktree:
\`${session.worktree_path}\`

Task directory:
\`${session.task_dir}\`

Branch:
\`${session.branch_name}\`

Selected agent:
\`${session.selected_agent_id ?? selectedAgent?.agent_id ?? "manual-handoff"}\`

Selected execution node:
\`${session.selected_execution_node_id ?? taskPacket.selected_execution_node}\`

## Task

${taskPacket.goal}

## Constraints

${(taskPacket.constraints ?? []).map((line) => `- ${line}`).join("\n")}

## Routing

- Selection: ${selectedAgent?.reason ?? "No routing reason recorded."}
- Availability: ${selectedAvailability?.summary ?? "No agent availability record found."}
- Validator: ${taskPacket.validator_result.status}

## Project Summary

${contextBundle.project_summary}

## Project Commands

${commandList || "- No project commands were configured."}

## Adapter Files

${renderAdapterFiles(contextBundle.adapter_files ?? {})}

## File Tree Summary

\`\`\`
${contextBundle.file_tree_summary ?? ""}
\`\`\`

## Git Status

\`\`\`
${contextBundle.git_status}
\`\`\`

## Response Format

Return either:

1. A JSON object with:
   - runner_id
   - agent_id
   - status
   - summary
   - files_changed
   - commands_run
   - tests_run
   - errors
   - follow_up_recommendations
   - known_risks

2. Or concise markdown if JSON is not practical.

DevLab will run the configured checks after you return the result.`;
}

export function buildManualResultTemplate(taskId: string): string {
  return `# Manual Runner Result for ${taskId}

Paste the full response from Codex, Claude Code, Copilot, or another runner below the marker.

${RESULT_MARKER}
`;
}

export function extractManualResultBody(text: string): string {
  const markerIndex = text.indexOf(RESULT_MARKER);
  if (markerIndex < 0) {
    return text.trim();
  }

  return text.slice(markerIndex + RESULT_MARKER.length).trim();
}

export function readManualRunnerOutput(args: {
  defaultResultPath: string;
  filePath?: string;
  stdinText?: string;
  fallbackStatus?: RunnerResult["status"];
}): ManualRunnerOutput {
  let source: ManualRunnerOutput["source"];
  let sourcePath: string | undefined;
  let rawText: string;

  if (args.stdinText && args.stdinText.trim()) {
    source = "stdin";
    rawText = args.stdinText.trim();
  } else {
    sourcePath = path.resolve(args.filePath ?? args.defaultResultPath);
    if (!fileExists(sourcePath)) {
      throw new Error(`Runner output file was not found: ${sourcePath}`);
    }

    source = args.filePath ? "external-file" : "task-file";
    rawText = extractManualResultBody(readTextFile(sourcePath));
  }

  if (!rawText.trim()) {
    throw new Error("Runner output is empty. Paste the result into the task result file or provide --paste/--file.");
  }

  return {
    source,
    sourcePath,
    rawText,
    parsedResult: parseManualRunnerResult(rawText, args.fallbackStatus),
  };
}

export function persistRunnerOutput(outputPath: string, rawText: string): void {
  writeTextFile(outputPath, `${rawText.trim()}\n`);
}

export function parseManualRunnerResult(
  rawText: string,
  fallbackStatus: RunnerResult["status"] = "success",
): RunnerResult {
  const jsonResult = tryParseRunnerJson(rawText);
  if (jsonResult) {
    return normalizeRunnerResult(jsonResult, fallbackStatus);
  }

  const summary = rawText
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean) ?? "Manual runner completed without a structured summary.";

  return {
    runner_id: "manual-handoff-v0.2",
    status: normalizeRunnerStatus(fallbackStatus),
    summary,
    commands_run: [],
    files_changed: [],
    tests_run: [],
    approvals_requested: [],
    errors: [],
    follow_up_recommendations: [],
    known_risks: [],
  };
}

function tryParseRunnerJson(rawText: string): Record<string, unknown> | null {
  try {
    return JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    const fencedMatch = rawText.match(/```json\s*([\s\S]*?)```/i);
    if (!fencedMatch) {
      return null;
    }

    try {
      return JSON.parse(fencedMatch[1]) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

function normalizeRunnerResult(json: Record<string, unknown>, fallbackStatus: RunnerResult["status"]): RunnerResult {
  const status = typeof json.status === "string"
    ? normalizeRunnerStatus(json.status)
    : normalizeRunnerStatus(fallbackStatus);

  return {
    runner_id: typeof json.runner_id === "string" ? json.runner_id : "manual-handoff-v0.2",
    agent_id: typeof json.agent_id === "string" ? json.agent_id : undefined,
    status,
    summary: typeof json.summary === "string" ? json.summary : "Manual runner returned structured output without a summary.",
    files_changed: toStringArray(json.files_changed),
    commands_run: toStringArray(json.commands_run),
    tests_run: Array.isArray(json.tests_run)
      ? json.tests_run
          .map((entry) => {
            if (!entry || typeof entry !== "object") {
              return null;
            }

            const record = entry as Record<string, unknown>;
            const command = typeof record.command === "string" ? record.command : null;
            const entryStatus: "passed" | "failed" = record.status === "failed" ? "failed" : "passed";

            return command
              ? {
                  command,
                  status: entryStatus,
                  output: typeof record.output === "string" ? record.output : undefined,
                }
              : null;
          })
          .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      : [],
    approvals_requested: toStringArray(json.approvals_requested),
    errors: toStringArray(json.errors),
    confidence: typeof json.confidence === "number" ? json.confidence : undefined,
    follow_up_recommendations: toStringArray(json.follow_up_recommendations),
    raw_log_path: typeof json.raw_log_path === "string" ? json.raw_log_path : undefined,
    known_risks: toStringArray(json.known_risks),
  };
}

function normalizeRunnerStatus(status: string): RunnerResult["status"] {
  if (status === "done") {
    return "done";
  }

  switch (status) {
    case "success":
    case "partial_success":
    case "failed":
    case "blocked_needs_approval":
    case "blocked_missing_capability":
    case "blocked_rate_limited":
    case "blocked_auth_failed":
    case "cancelled":
      return status;
    default:
      return "success";
  }
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((entry): entry is string => typeof entry === "string");
}

function renderAdapterFiles(files: Record<string, string>): string {
  const entries = Object.entries(files);
  if (entries.length === 0) {
    return "- No adapter files were present.";
  }

  return entries
    .map(([name, content]) => `### ${name}\n\n\`\`\`\n${content.trim()}\n\`\`\``)
    .join("\n\n");
}
