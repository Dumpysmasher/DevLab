import { runShellCommand } from "../core/process.js";
import type { CheckResult, ProjectAdapter } from "../core/types.js";

export function runConfiguredChecks(
  projectAdapter: ProjectAdapter,
  cwd: string,
  options: { execute: boolean; skipReason?: string },
): CheckResult[] {
  const commands = projectAdapter.commands ?? {};
  const results: CheckResult[] = [];

  for (const name of ["test", "lint", "build", "typecheck"] as const) {
    const command = commands[name];
    if (!command) {
      results.push({
        name,
        command: "",
        status: "skipped",
        duration_ms: 0,
        output_summary: "Skipped: command not configured.",
        output: "",
        exit_code: 0,
        details: ["command not configured"],
      });
      continue;
    }

    if (!options.execute) {
      results.push({
        name,
        command,
        status: "skipped",
        duration_ms: 0,
        output_summary: options.skipReason ?? "Skipped.",
        output: "",
        exit_code: 0,
        details: [options.skipReason ?? "skipped"],
      });
      continue;
    }

    const start = Date.now();
    const outcome = runShellCommand(command, cwd);
    const duration = Date.now() - start;

    results.push({
      name,
      command,
      status: outcome.exitCode === 0 ? "passed" : "failed",
      duration_ms: duration,
      output_summary: summarizeOutput(outcome.output),
      output: outcome.output,
      exit_code: outcome.exitCode,
    });
  }

  return results;
}

function summarizeOutput(output: string): string {
  const normalized = output
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (normalized.length === 0) {
    return "No output";
  }

  return normalized.slice(-3).join(" | ").slice(0, 280);
}
