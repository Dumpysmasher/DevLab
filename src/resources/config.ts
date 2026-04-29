import { fileExists, readJsonFile, writeJsonFile } from "../core/fs.js";
import { getResourceConfigPath } from "../core/paths.js";
import type {
  AgentProfile,
  HarnessProfile,
  ModelProfile,
  ModelRuntimeProfile,
  NodeProfile,
  ProviderServiceProfile,
  ResourceConfig,
  ResourceGraph,
} from "../core/types.js";

export interface LoadedResourceConfig {
  config: ResourceConfig;
  source: "explicit" | "inferred";
  path?: string;
}

export class ResourceConfigError extends Error {
  readonly path: string;

  constructor(filePath: string, message: string) {
    super(`Invalid resource config at ${filePath}: ${message}`);
    this.name = "ResourceConfigError";
    this.path = filePath;
  }
}

export function loadResourceConfig(): LoadedResourceConfig {
  const configPath = getResourceConfigPath();
  if (!fileExists(configPath)) {
    return {
      config: createInferredResourceConfig(),
      source: "inferred",
    };
  }

  try {
    const config = normalizeResourceConfig(readJsonFile<ResourceConfig>(configPath), configPath);
    return {
      config,
      source: "explicit",
      path: configPath,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new ResourceConfigError(configPath, message);
  }
}

export function saveResourceConfig(config: ResourceConfig): void {
  writeJsonFile(getResourceConfigPath(), normalizeResourceConfig(config));
}

export function loadResourceGraph(): {
  graph: ResourceGraph;
  source: "explicit" | "inferred";
  path?: string;
} {
  const loaded = loadResourceConfig();
  return {
    graph: createResourceGraph(loaded.config),
    source: loaded.source,
    path: loaded.path,
  };
}

export function createResourceGraph(config: ResourceConfig): ResourceGraph {
  return {
    config,
    nodesById: new Map(config.nodes.map((entry) => [entry.id, entry])),
    modelsById: new Map(config.models.map((entry) => [entry.id, entry])),
    modelRuntimesById: new Map(config.modelRuntimes.map((entry) => [entry.id, entry])),
    harnessesById: new Map(config.harnesses.map((entry) => [entry.id, entry])),
    providerServicesById: new Map(config.providerServices.map((entry) => [entry.id, entry])),
    agentsById: new Map(config.agents.map((entry) => [entry.id, entry])),
  };
}

export function upsertNode(config: ResourceConfig, node: NodeProfile): ResourceConfig {
  return {
    ...config,
    nodes: upsertById(config.nodes, node),
  };
}

export function upsertModel(config: ResourceConfig, model: ModelProfile): ResourceConfig {
  return {
    ...config,
    models: upsertById(config.models, model),
  };
}

export function upsertModelRuntime(config: ResourceConfig, runtime: ModelRuntimeProfile): ResourceConfig {
  return {
    ...config,
    modelRuntimes: upsertById(config.modelRuntimes, runtime),
  };
}

export function upsertHarness(config: ResourceConfig, harness: HarnessProfile): ResourceConfig {
  return {
    ...config,
    harnesses: upsertById(config.harnesses, harness),
  };
}

export function upsertProviderService(config: ResourceConfig, service: ProviderServiceProfile): ResourceConfig {
  return {
    ...config,
    providerServices: upsertById(config.providerServices, service),
  };
}

export function upsertAgent(config: ResourceConfig, agent: AgentProfile): ResourceConfig {
  return {
    ...config,
    agents: upsertById(config.agents, agent),
  };
}

export function removeResourceById(config: ResourceConfig, resourceType: string, id: string): ResourceConfig {
  switch (resourceType) {
    case "node":
      return { ...config, nodes: config.nodes.filter((entry) => entry.id !== id) };
    case "model":
      return { ...config, models: config.models.filter((entry) => entry.id !== id) };
    case "modelRuntime":
      return { ...config, modelRuntimes: config.modelRuntimes.filter((entry) => entry.id !== id) };
    case "harness":
      return { ...config, harnesses: config.harnesses.filter((entry) => entry.id !== id) };
    case "providerService":
      return { ...config, providerServices: config.providerServices.filter((entry) => entry.id !== id) };
    case "agent":
      return { ...config, agents: config.agents.filter((entry) => entry.id !== id) };
    default:
      throw new Error(`Unknown resource type: ${resourceType}`);
  }
}

function normalizeResourceConfig(config: ResourceConfig, source = "<inferred>"): ResourceConfig {
  if (config.version !== "0.3") {
    throw new ResourceConfigError(source, `Expected version "0.3" but found ${JSON.stringify(config.version)}.`);
  }

  return {
    version: "0.3",
    nodes: ensureUniqueIds(config.nodes ?? [], "node", source),
    models: ensureUniqueIds(config.models ?? [], "model", source),
    modelRuntimes: ensureUniqueIds(config.modelRuntimes ?? [], "modelRuntime", source),
    harnesses: ensureUniqueIds(config.harnesses ?? [], "harness", source),
    providerServices: ensureUniqueIds(config.providerServices ?? [], "providerService", source),
    agents: ensureUniqueIds(config.agents ?? [], "agent", source),
  };
}

function ensureUniqueIds<T extends { id: string }>(entries: T[], label: string, source: string): T[] {
  const seen = new Set<string>();
  for (const entry of entries) {
    if (!entry.id) {
      throw new ResourceConfigError(source, `${label} entry is missing an id.`);
    }
    if (seen.has(entry.id)) {
      throw new ResourceConfigError(source, `${label} ids must be unique. Duplicate: ${entry.id}`);
    }
    seen.add(entry.id);
  }
  return entries;
}

function upsertById<T extends { id: string }>(entries: T[], next: T): T[] {
  const existingIndex = entries.findIndex((entry) => entry.id === next.id);
  if (existingIndex < 0) {
    return [...entries, next];
  }

  return entries.map((entry, index) => index === existingIndex ? next : entry);
}

function createInferredResourceConfig(): ResourceConfig {
  return {
    version: "0.3",
    nodes: [
      {
        id: "local-dev-node",
        displayName: "Local Development Node",
        accessMode: "local",
        resourceRoles: ["execution", "agent-surface"],
        os: [normalizePlatform(process.platform)],
        connection: { type: "local" },
        capabilities: ["git", "shell", "filesystem", "node", "worktree"],
        limitations: [],
        workspaceProfiles: [],
        alwaysOn: true,
      },
    ],
    models: [],
    modelRuntimes: [],
    harnesses: [
      {
        id: "manual-handoff-harness",
        displayName: "Manual Handoff",
        mode: "manual",
        toolControlLevel: "none",
        editBehavior: "none",
        approvalIntegration: true,
        sandboxing: "devlab-guarded",
        supportsRepoContext: true,
        supportsJsonOutput: true,
      },
    ],
    providerServices: [],
    agents: [
      {
        id: "manual-handoff",
        displayName: "Manual Handoff",
        provider: "manual",
        capabilities: ["summarization", "basic-code", "review", "manual-execution"],
        roleFit: ["implementer", "reviewer", "summarizer"],
        costTier: "free",
        riskAllowance: ["low", "medium", "high", "critical"],
        controllability: "manual",
        preferredExecutionNodeId: "local-dev-node",
        dependencies: {
          harnessId: "manual-handoff-harness",
          localSurfaceNodeId: "local-dev-node",
          executionNodeIds: ["local-dev-node"],
          manualSurface: true,
        },
        notes: ["Fallback agent when no richer configured agent is available."],
      },
    ],
  };
}

function normalizePlatform(platform: NodeJS.Platform): string {
  switch (platform) {
    case "win32":
      return "windows";
    case "darwin":
      return "macos";
    default:
      return platform;
  }
}
