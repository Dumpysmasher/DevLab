import path from "node:path";
import { readdirSync, statSync } from "node:fs";
import { fileExists, readTextFile } from "../core/fs.js";
import { getGitDiffSummary } from "../core/repo.js";
import type { RepoInfo } from "../core/repo.js";
import type { ContextBundle, ProjectAdapter, TaskPacket } from "../core/types.js";

const REDACTION_PATTERNS = [
  ".env",
  ".env.*",
  "*.pem",
  "*.key",
  "id_rsa",
  "credentials.json",
  "secrets.*",
];

const EXCLUDED_NAMES = new Set([
  ".git",
  "node_modules",
  ".devlab",
  ".next",
  "dist",
  "build",
]);

export function buildContextBundle(args: {
  taskPacket: TaskPacket;
  repo: RepoInfo;
  adapter: ProjectAdapter;
}): ContextBundle {
  const { taskPacket, repo, adapter } = args;
  const adapterFiles = collectAdapterFiles(repo.root);
  const relevantDocs = Object.keys(adapterFiles);
  const treeLines: string[] = [];

  walkTree(repo.root, repo.root, 0, 2, treeLines, 100);

  return {
    context_bundle_id: `bundle-${taskPacket.task_id}`,
    task_id: taskPacket.task_id,
    active_project_root: repo.root,
    project_summary: readProjectSummary(repo.root, adapter),
    relevant_files: treeLines.map((line) => line.replace(/^[\s|-]+/, "")),
    relevant_docs: relevantDocs,
    commands: adapter.commands,
    current_errors_or_logs: "",
    architecture_notes: "",
    known_pitfalls: [],
    git_status: repo.gitStatus,
    git_diff: getGitDiffSummary(repo.root),
    recent_related_execution_records: [],
    redactions_applied: REDACTION_PATTERNS.map((pattern) => ({
      path: pattern,
      pattern,
      reason: "Sensitive file pattern excluded from handoff context.",
    })),
    created_at: new Date().toISOString(),
    project_adapter: adapter,
    adapter_files: adapterFiles,
    file_tree_summary: treeLines.join("\n"),
  };
}

function collectAdapterFiles(projectRoot: string): Record<string, string> {
  const files = ["AGENTS.md", ".dev/commands.md", ".dev/agent-overrides.md", ".dev/project.json"];
  const entries: Record<string, string> = {};

  for (const relativePath of files) {
    const absolutePath = path.join(projectRoot, relativePath);
    if (fileExists(absolutePath)) {
      entries[relativePath] = readTextFile(absolutePath);
    }
  }

  return entries;
}

function readProjectSummary(projectRoot: string, adapter: ProjectAdapter): string {
  const readmePath = path.join(projectRoot, "README.md");
  if (fileExists(readmePath)) {
    const readme = readTextFile(readmePath)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8)
      .join(" ");
    if (readme) {
      return readme;
    }
  }

  return adapter.name;
}

function walkTree(
  root: string,
  current: string,
  depth: number,
  maxDepth: number,
  lines: string[],
  limit: number,
): void {
  if (lines.length >= limit || depth > maxDepth) {
    return;
  }

  const entries = readdirSync(current, { withFileTypes: true })
    .filter((entry) => !shouldExclude(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name));

  for (const entry of entries) {
    if (lines.length >= limit) {
      return;
    }

    const absolutePath = path.join(current, entry.name);
    const relativePath = path.relative(root, absolutePath) || ".";
    lines.push(`${"  ".repeat(depth)}- ${relativePath}${entry.isDirectory() ? "/" : ""}`);

    if (entry.isDirectory()) {
      walkTree(root, absolutePath, depth + 1, maxDepth, lines, limit);
    } else if (entry.isFile() && statSync(absolutePath).size > 256 * 1024) {
      lines.push(`${"  ".repeat(depth + 1)}- [omitted large file]`);
    }
  }
}

function shouldExclude(name: string): boolean {
  if (EXCLUDED_NAMES.has(name)) {
    return true;
  }

  return REDACTION_PATTERNS.some((pattern) => matchesPattern(name, pattern));
}

function matchesPattern(name: string, pattern: string): boolean {
  if (!pattern.includes("*")) {
    return name === pattern;
  }

  const regex = new RegExp(`^${pattern.replaceAll(".", "\\.").replaceAll("*", ".*")}$`);
  return regex.test(name);
}
