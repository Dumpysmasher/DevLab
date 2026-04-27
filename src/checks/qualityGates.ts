import { hasUnmergedChanges } from "../core/repo.js";
import type { CheckResult, RunnerStatus, TaskPacket } from "../core/types.js";

const FORBIDDEN_PATH_PATTERNS = [
  /^\.env(?:\..+)?$/,
  /^.*\.pem$/,
  /^.*\.key$/,
  /^id_rsa$/,
  /^credentials\.json$/,
  /^secrets(?:\..+)?$/,
  /^node_modules\//,
  /^dist\//,
  /^build\//,
  /^vendor\//,
];

const SECRET_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "private_key", regex: /BEGIN (?:RSA|OPENSSH|EC|DSA) PRIVATE KEY/ },
  { label: "api_key_assignment", regex: /\b(?:api[_-]?key|token|secret|password)\b\s*[:=]\s*["'][^"'\n]{8,}["']/i },
  { label: "github_token", regex: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { label: "openai_key", regex: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { label: "aws_access_key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
];

export function buildQualityGateResults(args: {
  cwd: string;
  changedFiles: string[];
  gitDiff: string;
  runnerStatus: RunnerStatus;
  taskPacket: TaskPacket;
}): CheckResult[] {
  const worktreeState = buildWorktreeStateGate(args.cwd);
  const diffRequired = buildDiffRequiredGate(args.changedFiles, args.gitDiff, args.runnerStatus, args.taskPacket);
  const forbiddenPaths = buildForbiddenPathGate(args.changedFiles);
  const secretScan = buildSecretScanGate(args.gitDiff);

  return [worktreeState, diffRequired, forbiddenPaths, secretScan];
}

export function shouldExecuteProjectChecks(runnerStatus: RunnerStatus): boolean {
  return runnerStatus !== "cancelled";
}

function buildWorktreeStateGate(cwd: string): CheckResult {
  const hasConflicts = hasUnmergedChanges(cwd);

  return {
    name: "worktree_state",
    command: "git status --porcelain",
    status: hasConflicts ? "failed" : "passed",
    duration_ms: 0,
    output_summary: hasConflicts
      ? "Worktree has unmerged or conflicting git entries."
      : "No unmerged git entries detected.",
    output: "",
    exit_code: hasConflicts ? 1 : 0,
  };
}

function buildDiffRequiredGate(
  changedFiles: string[],
  gitDiff: string,
  runnerStatus: RunnerStatus,
  taskPacket: TaskPacket,
): CheckResult {
  const requiresDiff = runnerStatus === "success" || runnerStatus === "partial_success" || runnerStatus === "done";
  const hasDiff = changedFiles.length > 0 || gitDiff.trim().length > 0;
  const diffOptional = isExplicitNoChangeTask(taskPacket);

  if (!requiresDiff) {
    return {
      name: "diff_required",
      command: "git diff --stat HEAD",
      status: "skipped",
      duration_ms: 0,
      output_summary: `Skipped because runner status was ${runnerStatus}.`,
      output: "",
      exit_code: 0,
    };
  }

  if (!hasDiff && diffOptional) {
    return {
      name: "diff_required",
      command: "git diff --stat HEAD",
      status: "skipped",
      duration_ms: 0,
      output_summary: "Skipped: task explicitly marked advisory/docs/no-change and no diff was produced.",
      output: "",
      exit_code: 0,
      details: ["explicit advisory/docs/no-change task"],
    };
  }

  return {
    name: "diff_required",
    command: "git diff --stat HEAD",
    status: hasDiff ? "passed" : "failed",
    duration_ms: 0,
    output_summary: hasDiff
      ? "Detected worktree changes for this task."
      : "Runner reported completion but no git diff was detected.",
    output: "",
    exit_code: hasDiff ? 0 : 1,
  };
}

function buildForbiddenPathGate(changedFiles: string[]): CheckResult {
  const violations = changedFiles.filter((file) => FORBIDDEN_PATH_PATTERNS.some((pattern) => pattern.test(file)));

  return {
    name: "forbidden_paths",
    command: "git status --porcelain",
    status: violations.length === 0 ? "passed" : "failed",
    duration_ms: 0,
    output_summary: violations.length === 0
      ? "No forbidden paths were modified."
      : `Forbidden path changes detected: ${violations.join(", ")}`,
    output: violations.join("\n"),
    exit_code: violations.length === 0 ? 0 : 1,
    details: violations,
  };
}

function isExplicitNoChangeTask(taskPacket: TaskPacket): boolean {
  const haystack = [taskPacket.title, taskPacket.goal, taskPacket.raw_user_request]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();

  return /\b(advisory|no-change|no change|docs|documentation)\b/.test(haystack);
}

function buildSecretScanGate(gitDiff: string): CheckResult {
  const findings = SECRET_PATTERNS
    .filter((pattern) => pattern.regex.test(gitDiff))
    .map((pattern) => pattern.label);

  return {
    name: "secret_scan",
    command: "git diff HEAD",
    status: findings.length === 0 ? "passed" : "failed",
    duration_ms: 0,
    output_summary: findings.length === 0
      ? "No obvious secrets detected in the git diff."
      : `Possible secret material detected in diff: ${findings.join(", ")}`,
    output: findings.join("\n"),
    exit_code: findings.length === 0 ? 0 : 1,
    details: findings,
  };
}
