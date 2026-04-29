import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { removeFile } from "../../core/fs.js";
import { getResourceConfigPath } from "../../core/paths.js";
import type {
  AgentProfile,
  HarnessProfile,
  ModelProfile,
  ModelRuntimeProfile,
  NodeProfile,
  ProviderServiceProfile,
  ResourceConfig,
} from "../../core/types.js";
import {
  loadResourceConfig,
  removeResourceById,
  saveResourceConfig,
  upsertAgent,
  upsertHarness,
  upsertModel,
  upsertModelRuntime,
  upsertNode,
  upsertProviderService,
} from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";

export async function runResourcesCommand(args: string[]): Promise<void> {
  const [subcommand, ...rest] = args;
  switch (subcommand) {
    case "list":
      return runResourcesList();
    case "show":
      return runResourcesShow(rest[0]);
    case "status":
    case "doctor":
      return runResourcesDoctor();
    case "remove":
      return runResourcesRemove(rest[0], rest[1]);
    case "add":
      return runResourcesAdd();
    case undefined:
      return printResourcesHelp();
    default:
      throw new Error(`Unknown resources subcommand: ${subcommand}`);
  }
}

function runResourcesList(): void {
  const loaded = loadResourceConfig();
  console.log(`Resources source: ${loaded.source}${loaded.path ? ` (${loaded.path})` : ""}`);
  printCollection("Nodes", loaded.config.nodes);
  printCollection("Models", loaded.config.models);
  printCollection("Model runtimes", loaded.config.modelRuntimes);
  printCollection("Harnesses", loaded.config.harnesses);
  printCollection("Provider services", loaded.config.providerServices);
  printCollection("Agents", loaded.config.agents);
}

function runResourcesShow(id?: string): void {
  if (!id) {
    throw new Error("Usage: devlab resources show <id>");
  }

  const config = loadResourceConfig().config;
  const resource = [
    ...config.nodes,
    ...config.models,
    ...config.modelRuntimes,
    ...config.harnesses,
    ...config.providerServices,
    ...config.agents,
  ].find((entry) => entry.id === id);

  if (!resource) {
    throw new Error(`No resource found with id ${id}.`);
  }

  console.log(JSON.stringify(resource, null, 2));
}

async function runResourcesDoctor(): Promise<void> {
  const loaded = loadResourceConfig();
  const report = await runDoctor({
    config: loaded.config,
    nodesById: new Map(loaded.config.nodes.map((entry) => [entry.id, entry])),
    modelsById: new Map(loaded.config.models.map((entry) => [entry.id, entry])),
    modelRuntimesById: new Map(loaded.config.modelRuntimes.map((entry) => [entry.id, entry])),
    harnessesById: new Map(loaded.config.harnesses.map((entry) => [entry.id, entry])),
    providerServicesById: new Map(loaded.config.providerServices.map((entry) => [entry.id, entry])),
    agentsById: new Map(loaded.config.agents.map((entry) => [entry.id, entry])),
  });
  for (const group of [
    ["nodes", report.nodes],
    ["models", report.models],
    ["modelRuntimes", report.modelRuntimes],
    ["harnesses", report.harnesses],
    ["providerServices", report.providerServices],
    ["agents", report.agents],
  ] as const) {
    console.log(group[0]);
    for (const entry of group[1]) {
      console.log(`  - ${entry.id}: ${entry.status} ${entry.summary}`);
    }
  }
}

function runResourcesRemove(type?: string, id?: string): void {
  if (!type || !id) {
    throw new Error("Usage: devlab resources remove <node|model|modelRuntime|harness|providerService|agent> <id>");
  }

  const loaded = loadResourceConfig();
  if (loaded.source === "inferred" && !loaded.path) {
    removeFile(getResourceConfigPath());
  }

  const updated = removeResourceById(loaded.config, type, id);
  saveResourceConfig(updated);
  console.log(`Removed ${type} ${id} from ${getResourceConfigPath()}`);
}

async function runResourcesAdd(): Promise<void> {
  const loaded = loadResourceConfig();
  const rl = readline.createInterface({ input, output });

  try {
    const type = (await rl.question(
      "What are you adding? (node/model/model-runtime/harness/provider-service/agent): ",
    )).trim();

    let nextConfig: ResourceConfig;
    switch (type) {
      case "node":
        nextConfig = upsertNode(loaded.config, await promptNode(rl));
        break;
      case "model":
        nextConfig = upsertModel(loaded.config, await promptModel(rl));
        break;
      case "model-runtime":
        nextConfig = upsertModelRuntime(loaded.config, await promptModelRuntime(rl));
        break;
      case "harness":
        nextConfig = upsertHarness(loaded.config, await promptHarness(rl));
        break;
      case "provider-service":
        nextConfig = upsertProviderService(loaded.config, await promptProviderService(rl));
        break;
      case "agent":
        nextConfig = upsertAgent(loaded.config, await promptAgent(rl));
        break;
      default:
        throw new Error(`Unknown resource type: ${type}`);
    }

    saveResourceConfig(nextConfig);
    console.log(`Saved ${type} to ${getResourceConfigPath()}`);

    const doctorNow = (await rl.question("Run doctor now? (yes/no): ")).trim().toLowerCase();
    if (doctorNow === "yes" || doctorNow === "y") {
      await runResourcesDoctor();
    }
  } finally {
    rl.close();
  }
}

async function promptNode(rl: readline.Interface): Promise<NodeProfile> {
  const id = (await rl.question("Node id: ")).trim();
  const displayName = (await rl.question("Display name: ")).trim() || id;
  const accessMode = (await rl.question("Access mode (local/ssh/http-only/manual/saas-local-surface/unknown): ")).trim() as NodeProfile["accessMode"];
  const resourceRoles = splitCsv(await rl.question("Resource roles CSV (execution,model-host,agent-surface,...): "));
  const capabilities = splitCsv(await rl.question("Capabilities CSV (git,shell,filesystem,node,worktree,...): "));
  const hostOrUrl = (await rl.question("Connection host/base URL (optional): ")).trim();

  return {
    id,
    displayName,
    accessMode,
    resourceRoles: resourceRoles as NodeProfile["resourceRoles"],
    capabilities,
    connection: accessMode === "local"
      ? { type: "local" }
      : accessMode === "ssh"
        ? { type: "ssh", host: hostOrUrl }
        : accessMode === "http-only"
          ? { type: "http", baseUrl: hostOrUrl }
          : accessMode === "manual"
            ? { type: "manual" }
            : { type: "unknown", baseUrl: hostOrUrl || undefined },
    workspaceProfiles: resourceRoles.includes("execution")
      ? [{
          id: `${id}-workspace`,
          repoRoot: (await rl.question("Repo root path for execution node (optional): ")).trim() || undefined,
          worktreeRoot: (await rl.question("Worktree root path for execution node (optional): ")).trim() || undefined,
          writable: true,
          gitAvailable: capabilities.includes("git"),
        }]
      : [],
  };
}

async function promptModel(rl: readline.Interface): Promise<ModelProfile> {
  const id = (await rl.question("Model id: ")).trim();
  return {
    id,
    displayName: (await rl.question("Display name: ")).trim() || id,
    family: (await rl.question("Model family (optional): ")).trim() || undefined,
    capabilities: splitCsv(await rl.question("Capabilities CSV: ")),
    qualityTier: ((await rl.question("Quality tier (basic/strong/frontier, optional): ")).trim() || undefined) as ModelProfile["qualityTier"],
  };
}

async function promptModelRuntime(rl: readline.Interface): Promise<ModelRuntimeProfile> {
  const id = (await rl.question("Runtime id: ")).trim();
  const runtimeType = (await rl.question("Runtime type (ollama/openai-compatible/provider-api/manual/other): ")).trim() as ModelRuntimeProfile["runtimeType"];
  const endpoint = (await rl.question("Endpoint base URL (optional): ")).trim();
  return {
    id,
    displayName: (await rl.question("Display name: ")).trim() || id,
    modelId: (await rl.question("Backing model id: ")).trim(),
    runtimeType,
    endpoint: endpoint ? { type: "http", baseUrl: endpoint } : { type: "manual" },
    hostingNodeId: (await rl.question("Hosting node id (optional): ")).trim() || undefined,
    localSurfaceNodeId: (await rl.question("Local surface node id (optional): ")).trim() || undefined,
    capabilities: splitCsv(await rl.question("Capabilities CSV: ")),
    costTier: normalizeCostTier(await rl.question("Cost tier (local/free/low/medium/high/expensive): ")),
    marginalCost: normalizeMarginalCost(await rl.question("Marginal cost (none/low/medium/high): ")),
    allowedRiskLevels: splitCsv(await rl.question("Allowed risk levels CSV (low,medium,high,critical): ")) as ModelRuntimeProfile["allowedRiskLevels"],
    degradedAllowed: /^y(es)?$/i.test((await rl.question("Allow degraded mode? (yes/no): ")).trim()),
  };
}

async function promptHarness(rl: readline.Interface): Promise<HarnessProfile> {
  const id = (await rl.question("Harness id: ")).trim();
  return {
    id,
    displayName: (await rl.question("Display name: ")).trim() || id,
    mode: (await rl.question("Mode (manual/advisory/assisted/agentic): ")).trim() as HarnessProfile["mode"],
    toolControlLevel: (await rl.question("Tool control level (none/limited/full): ")).trim() as HarnessProfile["toolControlLevel"],
    editBehavior: (await rl.question("Edit behavior (none/patch/workspace-write): ")).trim() as HarnessProfile["editBehavior"],
    approvalIntegration: /^y(es)?$/i.test((await rl.question("Approval integration? (yes/no): ")).trim()),
    sandboxing: (await rl.question("Sandboxing (none/devlab-guarded/external): ")).trim() as HarnessProfile["sandboxing"],
    supportsRepoContext: /^y(es)?$/i.test((await rl.question("Supports repo context? (yes/no): ")).trim()),
    supportsJsonOutput: /^y(es)?$/i.test((await rl.question("Supports JSON output? (yes/no): ")).trim()),
  };
}

async function promptProviderService(rl: readline.Interface): Promise<ProviderServiceProfile> {
  const id = (await rl.question("Provider service id: ")).trim();
  const authType = (await rl.question("Auth type (env/command/manual/none): ")).trim() as NonNullable<ProviderServiceProfile["auth"]>["type"];
  const envVar = authType === "env" ? (await rl.question("Auth env var: ")).trim() : undefined;
  const program = authType === "command" ? (await rl.question("Auth command program: ")).trim() : undefined;
  const args = authType === "command" ? splitCsv(await rl.question("Auth command args CSV: ")) : undefined;

  return {
    id,
    displayName: (await rl.question("Display name: ")).trim() || id,
    provider: (await rl.question("Provider: ")).trim(),
    serviceType: (await rl.question("Service type (saas-agent/provider-api/subscription/manual): ")).trim() as ProviderServiceProfile["serviceType"],
    costTier: normalizeCostTier(await rl.question("Cost tier (local/free/low/medium/high/expensive): ")),
    controllability: (await rl.question("Controllability (manual/limited/high): ")).trim() as ProviderServiceProfile["controllability"],
    auth: { type: authType, envVar, program, args },
  };
}

async function promptAgent(rl: readline.Interface): Promise<AgentProfile> {
  const id = (await rl.question("Agent id: ")).trim();
  return {
    id,
    displayName: (await rl.question("Display name: ")).trim() || id,
    provider: (await rl.question("Provider: ")).trim(),
    capabilities: splitCsv(await rl.question("Capabilities CSV: ")),
    roleFit: splitCsv(await rl.question("Role fit CSV (implementer,reviewer,tester,...): ")),
    costTier: normalizeCostTier(await rl.question("Cost tier (local/free/low/medium/high/expensive): ")),
    riskAllowance: splitCsv(await rl.question("Risk allowance CSV (low,medium,high,critical): ")) as AgentProfile["riskAllowance"],
    controllability: (await rl.question("Controllability (manual/limited/high): ")).trim() as AgentProfile["controllability"],
    preferredExecutionNodeId: (await rl.question("Preferred execution node id (optional): ")).trim() || undefined,
    dependencies: {
      harnessId: (await rl.question("Harness id: ")).trim(),
      modelId: (await rl.question("Model id (optional): ")).trim() || undefined,
      modelRuntimeId: (await rl.question("Model runtime id (optional): ")).trim() || undefined,
      providerServiceId: (await rl.question("Provider service id (optional): ")).trim() || undefined,
      agentNodeId: (await rl.question("Agent node id (optional): ")).trim() || undefined,
      localSurfaceNodeId: (await rl.question("Local surface node id (optional): ")).trim() || undefined,
      executionNodeIds: splitCsv(await rl.question("Allowed execution node ids CSV (optional): ")),
      manualSurface: /^y(es)?$/i.test((await rl.question("Manual surface only? (yes/no): ")).trim()),
    },
  };
}

function printCollection(title: string, entries: Array<{ id: string }>): void {
  console.log(title);
  if (entries.length === 0) {
    console.log("  - none");
    return;
  }
  for (const entry of entries) {
    console.log(`  - ${entry.id}`);
  }
}

function printResourcesHelp(): void {
  console.log(`Usage:
  devlab resources list
  devlab resources show <id>
  devlab resources add
  devlab resources remove <type> <id>
  devlab resources doctor
  devlab resources status`);
}

function splitCsv(value: string): string[] {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function normalizeCostTier(value: string) {
  const tier = value.trim() || "medium";
  return tier as AgentProfile["costTier"];
}

function normalizeMarginalCost(value: string) {
  const cost = value.trim() || "low";
  return cost as ModelRuntimeProfile["marginalCost"];
}
