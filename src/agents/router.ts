import type {
  AgentProfile,
  AgentSelection,
  ComplexityLevel,
  CostTier,
  DoctorReport,
  NodeProfile,
  ResourceGraph,
  RoleAssignment,
  RoutingProposal,
  RiskLevel,
  TypedFallbackEntry,
  ValidatorResult,
} from "../core/types.js";
import { buildDependencySnapshot } from "../resources/doctor.js";

export interface RouteTaskOptions {
  graph: ResourceGraph;
  report: DoctorReport;
  projectRoot: string;
  forcedAgentId?: string;
  riskLevel: RiskLevel;
  complexityLevel: ComplexityLevel;
  requiredCapabilities?: string[];
}

export interface RouteTaskResult {
  selectedAgent: AgentProfile;
  selectedExecutionNode: NodeProfile;
  selection: AgentSelection;
  routingProposal: RoutingProposal;
  validatorResult: ValidatorResult;
  routingSummary: string;
}

export function routeTaskToAgent(options: RouteTaskOptions): RouteTaskResult {
  const { graph, report, projectRoot, forcedAgentId, riskLevel, complexityLevel, requiredCapabilities = [] } = options;
  const executionNode = selectExecutionNode(graph, report, projectRoot);
  const availableAgents = graph.config.agents
    .map((agent) => ({
      agent,
      health: report.agents.find((entry) => entry.id === agent.id),
      score: scoreAgent(agent, riskLevel, complexityLevel, requiredCapabilities),
    }))
    .filter((entry) => entry.health && entry.health.status !== "unavailable" && entry.health.status !== "offline");

  if (forcedAgentId) {
    const forced = graph.agentsById.get(forcedAgentId);
    if (!forced) {
      const validIds = graph.config.agents.map((agent) => agent.id).join(", ");
      throw new Error(`Unknown agent override: ${forcedAgentId}. Valid agent IDs: ${validIds}`);
    }
    const forcedProposal = buildProposal(forced, executionNode, riskLevel, complexityLevel, requiredCapabilities, graph, availableAgents);
    const forcedValidator = validateRoutingProposal(forcedProposal, graph, report, requiredCapabilities);
    return {
      selectedAgent: forced,
      selectedExecutionNode: executionNode,
      selection: {
        agent_id: forced.id,
        source: "forced",
        reason: "Selected by explicit user override.",
        available: forcedValidator.status !== "rejected",
        cost_tier: forced.costTier,
      },
      routingProposal: forcedProposal,
      validatorResult: forcedValidator,
      routingSummary: summarizeRoute(forced, executionNode, forcedValidator, forcedProposal.reason),
    };
  }

  const ranked = availableAgents
    .sort((left, right) => {
      const riskBias = compareCostTiers(left.agent.costTier, right.agent.costTier);
      return right.score - left.score || riskBias;
    });

  const selected = ranked.find((entry) => {
    const proposal = buildProposal(entry.agent, executionNode, riskLevel, complexityLevel, requiredCapabilities, graph, ranked);
    const validator = validateRoutingProposal(proposal, graph, report, requiredCapabilities);
    return validator.status !== "rejected";
  }) ?? ranked[0];

  if (!selected) {
    throw new Error("No configured agents are available. Run `devlab doctor` or `devlab resources add`.");
  }

  const routingProposal = buildProposal(
    selected.agent,
    executionNode,
    riskLevel,
    complexityLevel,
    requiredCapabilities,
    graph,
    ranked,
  );
  const validatorResult = validateRoutingProposal(routingProposal, graph, report, requiredCapabilities);

  return {
    selectedAgent: selected.agent,
    selectedExecutionNode: executionNode,
    selection: {
      agent_id: selected.agent.id,
      source: selected.agent.id === "manual-handoff" ? "default" : "heuristic",
      reason: routingProposal.reason,
      available: validatorResult.status !== "rejected",
      cost_tier: selected.agent.costTier,
    },
    routingProposal,
    validatorResult,
    routingSummary: summarizeRoute(selected.agent, executionNode, validatorResult, routingProposal.reason),
  };
}

export function validateRoutingProposal(
  proposal: RoutingProposal,
  graph: ResourceGraph,
  report: DoctorReport,
  requiredCapabilities: string[],
): ValidatorResult {
  const agent = graph.agentsById.get(proposal.selectedAgent);
  const executionNode = graph.nodesById.get(proposal.selectedExecutionNode);
  const warnings: string[] = [];
  const requiredApprovals: string[] = [];

  if (!agent) {
    return denied("Selected agent does not exist.");
  }
  if (!executionNode) {
    return denied("Selected execution node does not exist.");
  }

  const agentHealth = report.agents.find((entry) => entry.id === agent.id);
  const nodeHealth = report.nodes.find((entry) => entry.id === executionNode.id);
  if (!agentHealth || !isAllowedHealth(agentHealth.status, agent.dependencies.manualSurface === true)) {
    return denied(`Selected agent is not available: ${agentHealth?.summary ?? agent.id}`);
  }
  if (!nodeHealth || !isAllowedHealth(nodeHealth.status, false)) {
    return denied(`Selected execution node is not available: ${nodeHealth?.summary ?? executionNode.id}`);
  }
  if (!executionNode.resourceRoles.includes("execution")) {
    return denied(`Selected node ${executionNode.id} is not execution-capable.`);
  }

  const missingCapabilities = requiredCapabilities.filter((capability) => !agent.capabilities.includes(capability));
  if (missingCapabilities.length > 0) {
    return denied(`Selected agent is missing required capabilities: ${missingCapabilities.join(", ")}.`);
  }

  if (!agent.riskAllowance.includes(proposal.riskLevel)) {
    return denied(`Selected agent is not allowed for ${proposal.riskLevel}-risk work.`);
  }

  if (agent.controllability === "manual" && proposal.allowedTools.some((tool) => tool !== "repo-read" && tool !== "git-diff")) {
    warnings.push("Selected agent is manual; DevLab will enforce all execution through the local execution node.");
  }

  if (proposal.riskLevel === "high" || proposal.riskLevel === "critical") {
    requiredApprovals.push("high_risk_task");
  }

  if (proposal.allowedTools.some((tool) => /deploy|secret|delete|migration/.test(tool))) {
    requiredApprovals.push("high_risk_tooling");
  }

  const fallbackViolations = proposal.fallbackPlan.filter((fallback) => fallback.targetType === "agent" && !graph.agentsById.has(fallback.targetId));
  if (fallbackViolations.length > 0) {
    return denied(`Fallback plan references unknown agents: ${fallbackViolations.map((entry) => entry.targetId).join(", ")}.`);
  }

  if (requiredApprovals.length > 0) {
    return {
      status: "requires-approval",
      decision: "ask",
      requiredApprovals,
      warnings,
      modifications: [],
      reason: "The selected route is viable but requires approval due to task risk or tools.",
    };
  }

  return {
    status: warnings.length > 0 ? "accepted-with-warnings" : "accepted",
    decision: warnings.length > 0 ? "allow-with-warnings" : "allow",
    requiredApprovals: [],
    warnings,
    modifications: [],
    reason: "Selected runtime, harness, and execution node satisfy the current policy.",
  };
}

export function buildAssignedRoles(agentId: string): RoleAssignment[] {
  return [{ role: "implementer", agentId }];
}

export function dependencySnapshotForRoute(report: DoctorReport) {
  return buildDependencySnapshot(report);
}

function buildProposal(
  agent: AgentProfile,
  executionNode: NodeProfile,
  riskLevel: RiskLevel,
  complexityLevel: ComplexityLevel,
  requiredCapabilities: string[],
  graph: ResourceGraph,
  candidates: Array<{ agent: AgentProfile }>,
): RoutingProposal {
  return {
    taskId: "pending-task-id",
    riskLevel,
    complexityLevel,
    requiredCapabilities,
    selectedAgent: agent.id,
    selectedExecutionNode: executionNode.id,
    assignedRoles: buildAssignedRoles(agent.id),
    allowedTools: buildAllowedTools(agent, executionNode),
    requiresApproval: riskLevel === "high" || riskLevel === "critical",
    fallbackPlan: buildFallbackPlan(agent, riskLevel, candidates),
    reason: describeSelectionReason(agent, riskLevel, complexityLevel, requiredCapabilities),
    selectedModelRuntime: agent.dependencies.modelRuntimeId,
    selectedHarness: agent.dependencies.harnessId,
    selectedProviderService: agent.dependencies.providerServiceId,
    selectedModel: agent.dependencies.modelId,
  };
}

function selectExecutionNode(graph: ResourceGraph, report: DoctorReport, projectRoot: string): NodeProfile {
  const candidates = graph.config.nodes.filter((node) => node.resourceRoles.includes("execution"));
  const preferred = candidates.find((node) => {
    const health = report.nodes.find((entry) => entry.id === node.id);
    if (!health || !isAllowedHealth(health.status, false)) {
      return false;
    }
    if (node.accessMode === "local" || node.accessMode === "saas-local-surface") {
      return true;
    }
    return node.workspaceProfiles?.some((workspace) => projectRoot.startsWith(workspace.repoRoot ?? "")) ?? false;
  });

  if (!preferred) {
    throw new Error("No execution-capable node is currently available for this project.");
  }

  return preferred;
}

function buildAllowedTools(agent: AgentProfile, executionNode: NodeProfile): string[] {
  const baseTools = ["repo-read", "git-diff"];
  if (executionNode.capabilities.includes("filesystem")) {
    baseTools.push("file-write-worktree");
  }
  if (executionNode.capabilities.includes("shell")) {
    baseTools.push("shell");
  }
  if (executionNode.capabilities.includes("git")) {
    baseTools.push("git");
  }
  if (agent.controllability !== "manual") {
    baseTools.push("structured-handoff");
  }
  return [...new Set(baseTools)];
}

function buildFallbackPlan(
  selected: AgentProfile,
  riskLevel: RiskLevel,
  candidates: Array<{ agent: AgentProfile }>,
): TypedFallbackEntry[] {
  return candidates
    .filter((candidate) => candidate.agent.id !== selected.id)
    .slice(0, 3)
    .map((candidate) => ({
      targetType: "agent" as const,
      targetId: candidate.agent.id,
      reason: `Fallback to ${candidate.agent.displayName} if the preferred agent is unavailable.`,
      allowedForRiskLevels: candidate.agent.riskAllowance,
      degradedMode: compareCostTiers(candidate.agent.costTier, selected.costTier) > 0 || !candidate.agent.riskAllowance.includes(riskLevel),
      requiresApproval: riskLevel === "high" || riskLevel === "critical",
    }));
}

function scoreAgent(
  agent: AgentProfile,
  riskLevel: RiskLevel,
  complexityLevel: ComplexityLevel,
  requiredCapabilities: string[],
): number {
  let score = 0;

  if (agent.riskAllowance.includes(riskLevel)) {
    score += 8;
  }

  for (const capability of requiredCapabilities) {
    if (agent.capabilities.includes(capability)) {
      score += 4;
    }
  }

  if (agent.controllability === "high") {
    score += 3;
  } else if (agent.controllability === "limited") {
    score += 2;
  }

  if (riskLevel === "low" && agent.costTier === "local") {
    score += 4;
  }
  if ((riskLevel === "high" || complexityLevel === "very_complex") && agent.controllability !== "manual") {
    score += 3;
  }
  if (complexityLevel === "simple" && (agent.costTier === "free" || agent.costTier === "local" || agent.costTier === "low")) {
    score += 3;
  }

  score -= costTierWeight(agent.costTier);
  return score;
}

function summarizeRoute(
  agent: AgentProfile,
  executionNode: NodeProfile,
  validator: ValidatorResult,
  reason: string,
): string {
  return `${agent.displayName} (${agent.id}) was selected on execution node ${executionNode.id}. ${reason} Validator: ${validator.status}.`;
}

function describeSelectionReason(
  agent: AgentProfile,
  riskLevel: RiskLevel,
  complexityLevel: ComplexityLevel,
  requiredCapabilities: string[],
): string {
  if (requiredCapabilities.length > 0) {
    return `Selected for capability match: ${requiredCapabilities.join(", ")}.`;
  }
  return `Selected as the cheapest sufficiently capable ${riskLevel}-risk, ${complexityLevel} worker.`;
}

function compareCostTiers(left: CostTier, right: CostTier): number {
  return costTierWeight(left) - costTierWeight(right);
}

function costTierWeight(tier: CostTier): number {
  switch (tier) {
    case "local":
      return 0;
    case "free":
      return 1;
    case "low":
      return 2;
    case "medium":
      return 3;
    case "high":
      return 4;
    case "expensive":
      return 5;
  }
}

function isAllowedHealth(status: string, manualSurface: boolean): boolean {
  if (manualSurface && status === "unknown") {
    return true;
  }
  return status === "available" || status === "degraded" || status === "unknown";
}

function denied(reason: string): ValidatorResult {
  return {
    status: "rejected",
    decision: "deny",
    requiredApprovals: [],
    warnings: [],
    modifications: [],
    reason,
  };
}
