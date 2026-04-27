import { loadProjectAdapter } from "../../core/config.js";
import { getRepoInfo } from "../../core/repo.js";
import { runProgram } from "../../core/process.js";

export function runDoctorCommand(): void {
  const checks = [
    { name: "git", result: runProgram("git", ["--version"], process.cwd()) },
    { name: "node", result: runProgram("node", ["--version"], process.cwd()) },
    { name: "npm", result: runProgram("npm", ["--version"], process.cwd()) },
  ];

  for (const check of checks) {
    console.log(`${check.name}: ${check.result.exitCode === 0 ? "ok" : "missing"} ${check.result.stdout.trim()}`);
  }

  try {
    const repo = getRepoInfo(process.cwd());
    const project = loadProjectAdapter(repo.root);
    console.log(`repo: ok ${repo.root}`);
    console.log(`project adapter: ${project.source}${project.path ? ` (${project.path})` : ""}`);
  } catch (error) {
    console.log(`repo: unavailable ${(error as Error).message}`);
  }
}
