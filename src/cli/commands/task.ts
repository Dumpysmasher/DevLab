import path from "node:path";
import { loadProjectAdapter } from "../../core/config.js";
import { writeTextFile, writeJsonFile } from "../../core/fs.js";
import { ensureDevlabDirs, getTaskDir } from "../../core/paths.js";
import { getRepoInfo } from "../../core/repo.js";
import { buildContextBundle } from "../../context/contextBundle.js";
import { buildManualHandoffPrompt, buildManualResultTemplate } from "../../runners/manualHandoffRunner.js";
import { createTaskSession, saveContextBundle, saveTaskPacket } from "../../tasks/taskStore.js";
import { createTaskPacket, slugify } from "../../tasks/taskPacket.js";
import { createTaskWorktree } from "../../worktrees/worktreeManager.js";

export function runTaskCommand(args: string[]): void {
  const request = args.find((arg) => !arg.startsWith("--"));
  if (!request) {
    throw new Error('Usage: devlab task "<task description>" [--allow-dirty]');
  }

  const allowDirty = args.includes("--allow-dirty");

  ensureDevlabDirs();

  const repo = getRepoInfo(process.cwd());
  const project = loadProjectAdapter(repo.root);
  const taskPacket = createTaskPacket(request, repo.root, project.adapter);
  const slug = slugify(taskPacket.title);
  const taskDir = getTaskDir(taskPacket.task_id);
  const worktree = createTaskWorktree({
    repo,
    taskId: taskPacket.task_id,
    slug,
    allowDirty,
  });

  const contextBundle = buildContextBundle({
    taskPacket,
    repo,
    adapter: project.adapter,
  });

  const promptPath = path.join(taskDir, "handoff-prompt.md");
  const resultTemplatePath = path.join(taskDir, "manual-result.md");
  const runnerOutputPath = path.join(taskDir, "runner-output.md");
  const session = {
    task_id: taskPacket.task_id,
    title: taskPacket.title,
    project_root: repo.root,
    repo_name: repo.name,
    task_dir: taskDir,
    branch_name: worktree.branchName,
    worktree_path: worktree.worktreePath,
    prompt_path: promptPath,
    result_template_path: resultTemplatePath,
    runner_output_path: runnerOutputPath,
    task_packet_path: path.join(taskDir, "task-packet.json"),
    context_bundle_path: path.join(taskDir, "context-bundle.json"),
    execution_record_path: path.join(taskDir, "execution-record.json"),
    summary_path: path.join(taskDir, "summary.md"),
    created_at: taskPacket.created_at,
  };

  const prompt = buildManualHandoffPrompt({
    taskPacket,
    contextBundle,
    session,
  });

  saveTaskPacket(taskPacket.task_id, taskPacket);
  saveContextBundle(taskPacket.task_id, contextBundle);
  writeTextFile(promptPath, `${prompt}\n`);
  writeTextFile(resultTemplatePath, buildManualResultTemplate(taskPacket.task_id));
  writeJsonFile(path.join(taskDir, "task-metadata.json"), {
    adapter_source: project.source,
    adapter_path: project.path ?? null,
    repo_branch: repo.branch,
  });
  createTaskSession(session);

  console.log(`Created task ${taskPacket.task_id}`);
  console.log(`Worktree: ${session.worktree_path}`);
  console.log(`Prompt: ${session.prompt_path}`);
  console.log(`Result file: ${session.result_template_path}`);
  console.log("");
  console.log("Next steps:");
  console.log(`1. Paste the prompt from ${session.prompt_path} into your runner.`);
  console.log(`2. Paste the returned output into ${session.result_template_path}, or use --paste/--file.`);
  console.log(`3. Run: devlab handoff submit ${taskPacket.task_id}`);
}
