import { existsSync } from "node:fs";
import path from "node:path";
import { runProgram } from "../core/process.js";
import {
  getAgentStatusRoot,
  getHarnessStatusRoot,
  getNodeStatusRoot,
  getProviderStatusRoot,
  getResourceStatusRoot,
  getRuntimeStatusRoot,
} from "../core/paths.js";
import { writeJsonFile } from "../core/fs.js";
import type {
  AgentProfile,
  DependencyStatusSnapshot,
  DoctorReport,
  HarnessProfile,
  ModelRuntimeProfile,
  NodeProfile,
  ProviderServiceProfile,
  ResourceGraph,
  ResourceHealth,
  ResourceState,
} from "../core/types.js";

export async function runDoctor(graph: ResourceGraph): Promise<DoctorReport> {
  const generatedAt = new Date().toISOString();
  const nodeChecks = await Promise.all(graph.config.nodes.map((node) => validateNode(node)));
  const modelChecks = graph.config.models.map((model) => ({
    id: model.id,
    resourceType: "model",
    status: "available",
    summary: `${model.displayName} declared.`,
    checkedAt: generatedAt,
  } satisfies ResourceHealth));
  const providerChecks = await Promise.all(graph.config.providerServices.map((service) => validateProviderService(service)));
  const harnessChecks = await Promise.all(graph.config.harnesses.map((harness) => validateHarness(harness)));
  const runtimeChecks = await Promise.all(
    graph.config.modelRuntimes.map((runtime) => validateModelRuntime(runtime, graph, nodeChecks)),
  );
  const agentChecks = await Promise.all(
    graph.config.agents.map((agent) => validateAgent(agent, graph, nodeChecks, runtimeChecks, harnessChecks, providerChecks)),
  );

  const report: DoctorReport = {
    generatedAt,
    nodes: nodeChecks,
    models: modelChecks,
    modelRuntimes: runtimeChecks,
    harnesses: harnessChecks,
    providerServices: providerChecks,
    agents: agentChecks,
  };

  persistDoctorReport(report);
  return report;
}

export function buildDependencySnapshot(report: DoctorReport): DependencyStatusSnapshot {
  return {
    nodeStatuses: toStatusMap(report.nodes),
    runtimeStatuses: toStatusMap(report.modelRuntimes),
    harnessStatuses: toStatusMap(report.harnesses),
    providerServiceStatuses: toStatusMap(report.providerServices),
    agentStatuses: toStatusMap(report.agents),
  };
}

export function getHealth(report: DoctorReport, resourceType: ResourceHealth["resourceType"], id: string): ResourceHealth | undefined {
  const entries = resourceType === "node"
    ? report.nodes
    : resourceType === "model"
      ? report.models
      : resourceType === "modelRuntime"
        ? report.modelRuntimes
        : resourceType === "harness"
          ? report.harnesses
          : resourceType === "providerService"
            ? report.providerServices
            : report.agents;
  return entries.find((entry) => entry.id === id);
}

async function validateNode(node: NodeProfile): Promise<ResourceHealth> {
  const checkedAt = new Date().toISOString();
  if (node.accessMode === "manual") {
    return {
      id: node.id,
      resourceType: "node",
      status: "available",
      summary: `${node.displayName} is a manual resource.`,
      checkedAt,
    };
  }

  if (node.accessMode === "local" || node.accessMode === "saas-local-surface") {
    const warnings: string[] = [];
    const missingCapabilities = node.capabilities.filter((capability) => {
      const result = validateLocalCapability(capability);
      if (result === "unknown") {
        warnings.push(`Capability ${capability} is declared but not actively verified.`);
        return false;
      }
      return !result;
    });

    const workspaceWarnings = validateWorkspaceProfiles(node);
    warnings.push(...workspaceWarnings);

    if (missingCapabilities.length > 0) {
      return {
        id: node.id,
        resourceType: "node",
        status: "tool-missing",
        summary: `${node.displayName} is missing declared local capabilities: ${missingCapabilities.join(", ")}.`,
        checkedAt,
        warnings,
      };
    }

    return {
      id: node.id,
      resourceType: "node",
      status: workspaceWarnings.length > 0 ? "degraded" : "available",
      summary: `${node.displayName} is available locally.`,
      checkedAt,
      warnings,
    };
  }

  if (node.accessMode === "http-only" && node.connection?.baseUrl) {
    const reachable = await probeHttp(node.connection.baseUrl);
    return {
      id: node.id,
      resourceType: "node",
      status: reachable ? "available" : "offline",
      summary: reachable
        ? `${node.displayName} responded at ${node.connection.baseUrl}.`
        : `${node.displayName} did not respond at ${node.connection.baseUrl}.`,
      checkedAt,
    };
  }

  if (node.accessMode === "ssh" && node.connection?.host) {
    const sshCheck = runProgram("ssh", ["-o", "BatchMode=yes", "-o", "ConnectTimeout=3", node.connection.host, "exit"], process.cwd());
    return {
      id: node.id,
      resourceType: "node",
      status: sshCheck.exitCode === 0 ? "available" : "offline",
      summary: sshCheck.exitCode === 0
        ? `${node.displayName} accepted an SSH probe.`
        : `${node.displayName} did not accept an SSH probe.`,
      checkedAt,
    };
  }

  return {
    id: node.id,
    resourceType: "node",
    status: "unknown",
    summary: `${node.displayName} could not be fully validated with the declared access mode.`,
    checkedAt,
  };
}

async function validateProviderService(service: ProviderServiceProfile): Promise<ResourceHealth> {
  const checkedAt = new Date().toISOString();
  if (!service.auth || service.auth.type === "none" || service.auth.type === "manual") {
    return {
      id: service.id,
      resourceType: "providerService",
      status: service.auth?.type === "manual" ? "unknown" : "available",
      summary: `${service.displayName} has ${service.auth?.type === "manual" ? "manual" : "no"} auth validation configured.`,
      checkedAt,
    };
  }

  if (service.auth.type === "env") {
    const present = Boolean(service.auth.envVar && process.env[service.auth.envVar]);
    return {
      id: service.id,
      resourceType: "providerService",
      status: present ? "available" : "auth-failed",
      summary: present
        ? `${service.displayName} auth env var is present.`
        : `${service.displayName} auth env var is missing${service.auth.envVar ? `: ${service.auth.envVar}` : ""}.`,
      checkedAt,
    };
  }

  const result = runProgram(service.auth.program ?? "echo", service.auth.args ?? [], process.cwd());
  return {
    id: service.id,
    resourceType: "providerService",
    status: result.exitCode === 0 ? "available" : "auth-failed",
    summary: result.exitCode === 0
      ? `${service.displayName} auth check passed.`
      : `${service.displayName} auth check failed.`,
    checkedAt,
  };
}

async function validateHarness(harness: HarnessProfile): Promise<ResourceHealth> {
  const checkedAt = new Date().toISOString();
  if (!harness.availabilityCheck) {
    return {
      id: harness.id,
      resourceType: "harness",
      status: "available",
      summary: `${harness.displayName} is declared and ready.`,
      checkedAt,
    };
  }

  const result = runProgram(harness.availabilityCheck.program, harness.availabilityCheck.args ?? ["--version"], process.cwd());
  return {
    id: harness.id,
    resourceType: "harness",
    status: result.exitCode === 0 ? "available" : "unavailable",
    summary: result.exitCode === 0
      ? `${harness.displayName} availability check passed.`
      : `${harness.displayName} availability check failed.`,
    checkedAt,
  };
}

async function validateModelRuntime(
  runtime: ModelRuntimeProfile,
  graph: ResourceGraph,
  nodeChecks: ResourceHealth[],
): Promise<ResourceHealth> {
  const checkedAt = new Date().toISOString();
  if (runtime.hostingNodeId) {
    const hostStatus = nodeChecks.find((entry) => entry.id === runtime.hostingNodeId);
    if (hostStatus && !isHealthyEnough(hostStatus.status)) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "offline",
        summary: `${runtime.displayName} host node is not healthy: ${hostStatus.summary}`,
        checkedAt,
      };
    }
    if (!graph.nodesById.has(runtime.hostingNodeId)) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "missing",
        summary: `${runtime.displayName} references missing node ${runtime.hostingNodeId}.`,
        checkedAt,
      };
    }
  }

  if (!graph.modelsById.has(runtime.modelId)) {
    return {
      id: runtime.id,
      resourceType: "modelRuntime",
      status: "model-missing",
      summary: `${runtime.displayName} references missing model ${runtime.modelId}.`,
      checkedAt,
    };
  }

  if (!runtime.endpoint?.baseUrl) {
    return {
      id: runtime.id,
      resourceType: "modelRuntime",
      status: "unknown",
      summary: `${runtime.displayName} has no probeable endpoint configured.`,
      checkedAt,
    };
  }

  if (runtime.runtimeType === "ollama") {
    return validateOllamaRuntime(runtime, checkedAt);
  }

  const reachable = await probeHttp(runtime.endpoint.baseUrl);
  return {
    id: runtime.id,
    resourceType: "modelRuntime",
    status: reachable ? "available" : "offline",
    summary: reachable
      ? `${runtime.displayName} responded at ${runtime.endpoint.baseUrl}.`
      : `${runtime.displayName} did not respond at ${runtime.endpoint.baseUrl}.`,
    checkedAt,
  };
}

async function validateAgent(
  agent: AgentProfile,
  graph: ResourceGraph,
  nodeChecks: ResourceHealth[],
  runtimeChecks: ResourceHealth[],
  harnessChecks: ResourceHealth[],
  providerChecks: ResourceHealth[],
): Promise<ResourceHealth> {
  const checkedAt = new Date().toISOString();
  const warnings: string[] = [];
  const dependencyErrors: string[] = [];

  const harness = graph.harnessesById.get(agent.dependencies.harnessId);
  if (!harness) {
    dependencyErrors.push(`missing harness ${agent.dependencies.harnessId}`);
  }

  const harnessStatus = harnessChecks.find((entry) => entry.id === agent.dependencies.harnessId);
  if (harnessStatus && !isHealthyEnough(harnessStatus.status)) {
    dependencyErrors.push(`harness unavailable: ${harnessStatus.summary}`);
  }

  if (agent.dependencies.modelRuntimeId) {
    const runtime = graph.modelRuntimesById.get(agent.dependencies.modelRuntimeId);
    if (!runtime) {
      dependencyErrors.push(`missing runtime ${agent.dependencies.modelRuntimeId}`);
    }
    const runtimeStatus = runtimeChecks.find((entry) => entry.id === agent.dependencies.modelRuntimeId);
    if (runtimeStatus && runtimeStatus.status === "degraded" && runtime?.degradedAllowed) {
      warnings.push(runtimeStatus.summary);
    } else if (runtimeStatus && !isHealthyEnough(runtimeStatus.status)) {
      dependencyErrors.push(`runtime unavailable: ${runtimeStatus.summary}`);
    }
  }

  if (agent.dependencies.providerServiceId) {
    const service = graph.providerServicesById.get(agent.dependencies.providerServiceId);
    if (!service) {
      dependencyErrors.push(`missing provider service ${agent.dependencies.providerServiceId}`);
    }
    const serviceStatus = providerChecks.find((entry) => entry.id === agent.dependencies.providerServiceId);
    if (serviceStatus && !isHealthyEnough(serviceStatus.status)) {
      dependencyErrors.push(`provider service unavailable: ${serviceStatus.summary}`);
    }
  }

  for (const nodeId of [
    agent.dependencies.agentNodeId,
    agent.dependencies.localSurfaceNodeId,
    ...(agent.dependencies.executionNodeIds ?? []),
  ].filter((entry): entry is string => Boolean(entry))) {
    if (!graph.nodesById.has(nodeId)) {
      dependencyErrors.push(`missing node ${nodeId}`);
      continue;
    }
    const nodeStatus = nodeChecks.find((entry) => entry.id === nodeId);
    if (nodeStatus && !isHealthyEnough(nodeStatus.status)) {
      dependencyErrors.push(`node unavailable: ${nodeStatus.summary}`);
    }
  }

  if (agent.availabilityCheck) {
    const result = runProgram(agent.availabilityCheck.program, agent.availabilityCheck.args ?? ["--version"], process.cwd());
    if (result.exitCode !== 0) {
      dependencyErrors.push(`agent availability check failed: ${agent.availabilityCheck.program}`);
    }
  }

  if (dependencyErrors.length > 0) {
    const authFailure = dependencyErrors.some((entry) => entry.includes("provider service unavailable"));
    return {
      id: agent.id,
      resourceType: "agent",
      status: authFailure ? "auth-failed" : "unavailable",
      summary: `${agent.displayName} is unavailable: ${dependencyErrors.join("; ")}.`,
      checkedAt,
      warnings,
    };
  }

  return {
    id: agent.id,
    resourceType: "agent",
    status: warnings.length > 0 ? "degraded" : "available",
    summary: `${agent.displayName} is available.`,
    checkedAt,
    warnings,
    details: {
      harness: harness?.id,
    },
  };
}

async function validateOllamaRuntime(runtime: ModelRuntimeProfile, checkedAt: string): Promise<ResourceHealth> {
  const baseUrl = runtime.endpoint?.baseUrl;
  if (!baseUrl) {
    return {
      id: runtime.id,
      resourceType: "modelRuntime",
      status: "missing",
      summary: `${runtime.displayName} is missing a base URL.`,
      checkedAt,
    };
  }

  try {
    const tagsResponse = await fetchWithTimeout(`${baseUrl}/api/tags`);
    if (!tagsResponse.ok) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "needs-start",
        summary: `${runtime.displayName} tags probe failed with HTTP ${tagsResponse.status}.`,
        checkedAt,
      };
    }

    const tagsPayload = await tagsResponse.json() as { models?: Array<{ name?: string }> };
    const modelFound = tagsPayload.models?.some((model) => model.name === runtime.modelId) ?? false;
    if (!modelFound) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "model-missing",
        summary: `${runtime.displayName} endpoint is reachable but model ${runtime.modelId} is not installed.`,
        checkedAt,
      };
    }

    const generateResponse = await fetchWithTimeout(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: runtime.modelId,
        prompt: runtime.smokeTestPrompt ?? "Reply with the single word ok.",
        stream: false,
      }),
    });
    if (!generateResponse.ok) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "degraded",
        summary: `${runtime.displayName} responded to tags but smoke inference failed with HTTP ${generateResponse.status}.`,
        checkedAt,
      };
    }

    const payload = await generateResponse.json() as { response?: string };
    if (typeof payload.response !== "string" || payload.response.trim().length === 0) {
      return {
        id: runtime.id,
        resourceType: "modelRuntime",
        status: "degraded",
        summary: `${runtime.displayName} returned an empty smoke response.`,
        checkedAt,
      };
    }

    return {
      id: runtime.id,
      resourceType: "modelRuntime",
      status: "available",
      summary: `${runtime.displayName} is reachable and passed a smoke inference.`,
      checkedAt,
    };
  } catch (error) {
    return {
      id: runtime.id,
      resourceType: "modelRuntime",
      status: "offline",
      summary: `${runtime.displayName} endpoint probe failed: ${(error as Error).message}`,
      checkedAt,
    };
  }
}

function validateLocalCapability(capability: string): boolean | "unknown" {
  switch (capability) {
    case "git":
      return runProgram("git", ["--version"], process.cwd()).exitCode === 0;
    case "shell":
    case "filesystem":
    case "worktree":
      return true;
    case "node":
      return runProgram("node", ["--version"], process.cwd()).exitCode === 0;
    case "npm":
      return runProgram("npm", ["--version"], process.cwd()).exitCode === 0;
    case "python":
      return runProgram("python", ["--version"], process.cwd()).exitCode === 0;
    case "docker":
      return runProgram("docker", ["--version"], process.cwd()).exitCode === 0;
    case "ollama":
      return runProgram("ollama", ["--version"], process.cwd()).exitCode === 0;
    case "codex-cli":
      return runProgram("codex", ["--version"], process.cwd()).exitCode === 0;
    case "claude-cli":
      return runProgram("claude", ["--version"], process.cwd()).exitCode === 0;
    case "gh-copilot":
      return runProgram("gh", ["copilot", "--version"], process.cwd()).exitCode === 0;
    default:
      return "unknown";
  }
}

function validateWorkspaceProfiles(node: NodeProfile): string[] {
  const warnings: string[] = [];
  for (const workspace of node.workspaceProfiles ?? []) {
    if (workspace.repoRoot && !existsSync(workspace.repoRoot)) {
      warnings.push(`Workspace repo root is missing: ${workspace.repoRoot}`);
    }
    if (workspace.worktreeRoot && !existsSync(workspace.worktreeRoot)) {
      warnings.push(`Workspace worktree root is missing: ${workspace.worktreeRoot}`);
    }
  }
  return warnings;
}

async function probeHttp(baseUrl: string): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(baseUrl);
    return response.ok || response.status < 500;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(input: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function toStatusMap(entries: ResourceHealth[]): Record<string, ResourceState> {
  return Object.fromEntries(entries.map((entry) => [entry.id, entry.status]));
}

function isHealthyEnough(status: ResourceState): boolean {
  return status === "available" || status === "degraded" || status === "unknown";
}

function persistDoctorReport(report: DoctorReport): void {
  writeJsonFile(path.join(getResourceStatusRoot(), "latest.json"), report);
  writeJsonFile(path.join(getNodeStatusRoot(), "latest.json"), report.nodes);
  writeJsonFile(path.join(getRuntimeStatusRoot(), "latest.json"), report.modelRuntimes);
  writeJsonFile(path.join(getHarnessStatusRoot(), "latest.json"), report.harnesses);
  writeJsonFile(path.join(getProviderStatusRoot(), "latest.json"), report.providerServices);
  writeJsonFile(path.join(getAgentStatusRoot(), "latest.json"), report.agents);
}
