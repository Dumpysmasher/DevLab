import { listAgentAvailability } from "../../agents/registry.js";
import { routeTaskToAgent } from "../../agents/router.js";
import path from "node:path";
import { loadProjectAdapter } from "../../core/config.js";
import { writeJsonFile, writeTextFile } from "../../core/fs.js";
import { ensureDevlabDirs, getTaskDir } from "../../core/paths.js";
import { getRepoInfo } from "../../core/repo.js";
import { buildContextBundle } from "../../context/contextBundle.js";
import { loadResourceGraph } from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";
import { buildManualHandoffPrompt, buildManualResultTemplate } from "../../runners/manualHandoffRunner.js";
import { createTaskSession, saveContextBundle, saveTaskPacket } from "../../tasks/taskStore.js";
import { classifyComplexity, classifyRisk, createTaskPacket, slugify } from "../../tasks/taskPacket.js";
import { createTaskWorktree } from "../../worktrees/worktreeManager.js";

export async function runTaskCommand(args: string[]): Promise<void> {
  const parsed = parseTaskArgs(args);
  const request = parsed.request;
  if (!request) {
    throw new Error('Usage: devlab task "<task description>" [--allow-dirty] [--agent <agent-id>]');
  }

  ensureDevlabDirs();

  const repo = getRepoInfo(process.cwd());
  const project = loadProjectAdapter(repo.root);
  const resources = loadResourceGraph();
  const doctorReport = await runDoctor(resources.graph);
  const availability = listAgentAvailability(resources.graph, doctorReport);
  const routed = routeTaskToAgent({
    graph: resources.graph,
    report: doctorReport,
    projectRoot: repo.root,
    forcedAgentId: parsed.agentId,
    riskLevel: classifyRisk(request),
    complexityLevel: classifyComplexity(request),
  });
  const taskPacket = createTaskPacket(
    request,
    repo.root,
    project.adapter,
    routed.selection,
    availability,
    routed.routingSummary,
    routed.routingProposal,
    routed.validatorResult,
    {
      nodeStatuses: Object.fromEntries(doctorReport.nodes.map((entry) => [entry.id, entry.status])),
      runtimeStatuses: Object.fromEntries(doctorReport.modelRuntimes.map((entry) => [entry.id, entry.status])),
      harnessStatuses: Object.fromEntries(doctorReport.harnesses.map((entry) => [entry.id, entry.status])),
      providerServiceStatuses: Object.fromEntries(doctorReport.providerServices.map((entry) => [entry.id, entry.status])),
      agentStatuses: Object.fromEntries(doctorReport.agents.map((entry) => [entry.id, entry.status])),
    },
  );
  const slug = slugify(taskPacket.title);
  const taskDir = getTaskDir(taskPacket.task_id);
  const worktree = createTaskWorktree({
    repo,
    taskId: taskPacket.task_id,
    slug,
    allowDirty: parsed.allowDirty,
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
    selected_agent_id: routed.selectedAgent.id,
    selected_execution_node_id: routed.selectedExecutionNode.id,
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
    resource_graph_source: resources.source,
    resource_graph_path: resources.path ?? null,
    selected_agent_id: routed.selectedAgent.id,
    selected_execution_node_id: routed.selectedExecutionNode.id,
    repo_branch: repo.branch,
  });
  createTaskSession(session);

  console.log(`Created task ${taskPacket.task_id}`);
  console.log(`Selected agent: ${routed.selectedAgent.id} (${routed.selectedAgent.displayName})`);
  console.log(`Selected execution node: ${routed.selectedExecutionNode.id} (${routed.selectedExecutionNode.displayName})`);
  console.log(`Validator: ${routed.validatorResult.status}`);
  console.log(`Worktree: ${session.worktree_path}`);
  console.log(`Prompt: ${session.prompt_path}`);
  console.log(`Result file: ${session.result_template_path}`);
  console.log("");
  console.log("Next steps:");
  console.log(`1. Paste the prompt from ${session.prompt_path} into ${routed.selectedAgent.displayName} or another compatible runner.`);
  console.log(`2. Paste the returned output into ${session.result_template_path}, or use --paste/--file.`);
  console.log(`3. Run: devlab handoff submit ${taskPacket.task_id}`);
}

function parseTaskArgs(args: string[]): { request?: string; allowDirty: boolean; agentId?: string } {
  let request: string | undefined;
  let allowDirty = false;
  let agentId: string | undefined;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--allow-dirty") {
      allowDirty = true;
      continue;
    }
    if (arg === "--agent") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("Missing value for --agent");
      }
      agentId = value;
      index += 1;
      continue;
    }
    if (!arg.startsWith("--") && !request) {
      request = arg;
    }
  }

  return { request, allowDirty, agentId };
}
