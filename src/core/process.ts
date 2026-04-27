import { spawnSync } from "node:child_process";

export interface CommandResult {
  command: string;
  cwd: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  output: string;
}

export function runShellCommand(command: string, cwd: string): CommandResult {
  const completed = spawnSync(command, {
    cwd,
    shell: true,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });

  const stdout = completed.stdout ?? "";
  const stderr = completed.stderr ?? "";

  return {
    command,
    cwd,
    exitCode: completed.status ?? 1,
    stdout,
    stderr,
    output: [stdout, stderr].filter(Boolean).join("\n").trim(),
  };
}

export function runProgram(program: string, args: string[], cwd: string): CommandResult {
  const completed = spawnSync(program, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });

  const stdout = completed.stdout ?? "";
  const stderr = completed.stderr ?? "";

  return {
    command: [program, ...args].join(" "),
    cwd,
    exitCode: completed.status ?? 1,
    stdout,
    stderr,
    output: [stdout, stderr].filter(Boolean).join("\n").trim(),
  };
}

export function assertCommandSucceeded(result: CommandResult, context: string): CommandResult {
  if (result.exitCode !== 0) {
    throw new Error(`${context}\n${result.output || result.command}`);
  }

  return result;
}
