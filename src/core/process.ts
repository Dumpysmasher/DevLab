import { spawnSync } from "node:child_process";
import path from "node:path";
import { existsSync } from "node:fs";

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
  const resolved = resolveProgramForExecution(program);
  const completed = resolved.kind === "cmd-script"
    ? spawnSync(buildWindowsCommandLine(resolved.program, args), {
        cwd,
        shell: true,
        encoding: "utf8",
        maxBuffer: 10 * 1024 * 1024,
      })
    : spawnSync(
        resolved.launcher,
        resolved.kind === "powershell-script" ? ["-File", resolved.program, ...args] : args,
        {
          cwd,
          encoding: "utf8",
          maxBuffer: 10 * 1024 * 1024,
        },
      );

  const stdout = completed.stdout ?? "";
  const stderr = completed.stderr ?? "";

  return {
    command: [resolved.program, ...args].join(" "),
    cwd,
    exitCode: completed.status ?? 1,
    stdout,
    stderr,
    output: [stdout, stderr].filter(Boolean).join("\n").trim(),
  };
}

export function resolveProgramForExecution(program: string): {
  launcher: string;
  program: string;
  kind: "direct" | "powershell-script" | "cmd-script";
} {
  if (process.platform !== "win32") {
    return { launcher: program, program, kind: "direct" };
  }

  const resolvedProgram = resolveWindowsProgram(program);
  if (!resolvedProgram) {
    return { launcher: program, program, kind: "direct" };
  }

  if (resolvedProgram.toLowerCase().endsWith(".ps1")) {
    return {
      launcher: process.env.PWSH_PATH || "powershell.exe",
      program: resolvedProgram,
      kind: "powershell-script",
    };
  }

  if (resolvedProgram.toLowerCase().endsWith(".cmd") || resolvedProgram.toLowerCase().endsWith(".bat")) {
    return {
      launcher: process.env.ComSpec || "cmd.exe",
      program: resolvedProgram,
      kind: "cmd-script",
    };
  }

  return {
    launcher: resolvedProgram,
    program: resolvedProgram,
    kind: "direct",
  };
}

function resolveWindowsProgram(program: string): string | null {
  if (hasExtension(program)) {
    return fileOnPath(program) ?? null;
  }

  const extensions = windowsExecutableExtensions();
  for (const candidate of [...extensions.map((ext) => `${program}${ext}`), program]) {
    const match = fileOnPath(candidate);
    if (match) {
      return match;
    }
  }

  return null;
}

function hasExtension(program: string): boolean {
  return path.extname(program).length > 0;
}

function fileOnPath(candidate: string): string | undefined {
  if (path.isAbsolute(candidate) && existsSync(candidate)) {
    return candidate;
  }

  const pathEntries = (process.env.PATH ?? "")
    .split(path.delimiter)
    .map((entry) => entry.trim())
    .filter(Boolean);

  for (const entry of pathEntries) {
    const fullPath = path.join(entry, candidate);
    if (existsSync(fullPath)) {
      return fullPath;
    }
  }

  return undefined;
}

function windowsExecutableExtensions(): string[] {
  const pathExt = process.env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD;.PS1";
  return pathExt
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => entry.toLowerCase());
}

function buildWindowsCommandLine(program: string, args: string[]): string {
  return [program, ...args].map(quoteWindowsArgument).join(" ");
}

function quoteWindowsArgument(value: string): string {
  if (value.length === 0) {
    return '""';
  }

  if (!/[\s"]/u.test(value)) {
    return value;
  }

  return `"${value.replace(/"/g, '""')}"`;
}

export function assertCommandSucceeded(result: CommandResult, context: string): CommandResult {
  if (result.exitCode !== 0) {
    throw new Error(`${context}\n${result.output || result.command}`);
  }

  return result;
}
