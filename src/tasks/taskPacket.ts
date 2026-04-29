import type {
  AgentAvailability,
  AgentSelection,
  ComplexityLevel,
  DependencyStatusSnapshot,
  ProjectAdapter,
  RiskLevel,
  RoutingProposal,
  TaskPacket,
  TypedFallbackEntry,
  ValidatorResult,
} from "../core/types.js";

export function createTaskId(now = new Date()): string {
  const iso = now.toISOString().replace(/[-:TZ.]/g, "");
  const compact = `${iso.slice(0, 8)}-${iso.slice(8, 14)}`;
  const random = Math.random().toString(36).slice(2, 8);
  return `task-${compact}-${random}`;
}

export function slugify(input: string): string {
  const words = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);

  return words.join("-") || "task";
}

export function createTaskPacket(
  request: string,
  projectRoot: string,
  adapter: ProjectAdapter,
  agentSelection: AgentSelection,
  availability: AgentAvailability[],
  routingSummary: string,
  routingProposal: RoutingProposal,
  validatorResult: ValidatorResult,
  dependencyStatusSnapshot: DependencyStatusSnapshot,
  taskId = createTaskId(),
): TaskPacket {
  const createdAt = new Date().toISOString();
  const title = summarizeTitle(request);
  const riskLevel = classifyRisk(request);
  const complexityLevel = classifyComplexity(request);
  const testPlan = getConfiguredChecks(adapter);

  return {
    task_id: taskId,
    title,
    raw_user_request: request,
    active_project_root: projectRoot,
    goal: request,
    non_goals: [],
    assumptions: adapter.defaultBranch ? [`Default branch is ${adapter.defaultBranch}.`] : [],
    constraints: [
      "Work in the isolated git worktree created for this task.",
      "Do not modify secret files or credentials.",
      "Return a concise final result for DevLab to record.",
    ],
    affected_areas: [],
    risk_level: riskLevel,
    complexity_level: complexityLevel,
    architecture_mode: false,
    execution_mode: "assisted_execution",
    required_capabilities: [],
    selected_agent: routingProposal.selectedAgent,
    selected_execution_node: routingProposal.selectedExecutionNode,
    selected_model_runtime: routingProposal.selectedModelRuntime,
    selected_model: routingProposal.selectedModel,
    selected_harness: routingProposal.selectedHarness,
    selected_provider_service: routingProposal.selectedProviderService,
    selected_agent_details: [agentSelection],
    agent_availability: availability,
    routing_summary: routingSummary,
    routing_proposal: {
      ...routingProposal,
      taskId,
    },
    validator_result: validatorResult,
    assigned_roles: routingProposal.assignedRoles,
    allowed_tools: routingProposal.allowedTools,
    approval_gates: buildApprovalGates(adapter),
    test_plan: testPlan,
    fallback_plan: appendManualFallback(routingProposal.fallbackPlan),
    dependency_status_snapshot: dependencyStatusSnapshot,
    status: "created",
    created_at: createdAt,
  };
}

export function getConfiguredChecks(adapter: ProjectAdapter): Array<"test" | "lint" | "build" | "typecheck"> {
  const commands = adapter.commands ?? {};
  const checks: Array<"test" | "lint" | "build" | "typecheck"> = [];

  for (const check of ["test", "lint", "build", "typecheck"] as const) {
    if (commands[check]) {
      checks.push(check);
    }
  }

  return checks;
}

function summarizeTitle(request: string): string {
  const cleaned = request.trim().replace(/\s+/g, " ");
  return cleaned.length > 72 ? `${cleaned.slice(0, 69)}...` : cleaned;
}

export function classifyRisk(request: string): RiskLevel {
  const lower = request.toLowerCase();
  if (/(deploy|production|migration|schema|database|secret|auth)/.test(lower)) {
    return "high";
  }
  if (/(refactor|runner|workflow|cli|build|test)/.test(lower)) {
    return "medium";
  }
  return "low";
}

export function classifyComplexity(request: string): ComplexityLevel {
  const wordCount = request.trim().split(/\s+/).length;
  if (wordCount > 25) {
    return "complex";
  }
  if (wordCount > 12) {
    return "medium";
  }
  return "simple";
}

function buildApprovalGates(adapter: ProjectAdapter): string[] {
  const rules = adapter.riskRules ?? {};
  const approvals: string[] = [];

  if (rules.schemaChangesRequireApproval) {
    approvals.push("schema_change");
  }
  if (rules.deployRequiresApproval) {
    approvals.push("prod_deploy");
  }
  if (rules.secretChangesRequireApproval) {
    approvals.push("secret_change");
  }

  return approvals;
}

function appendManualFallback(fallbacks: TypedFallbackEntry[]): TypedFallbackEntry[] {
  const manualFallback: TypedFallbackEntry = {
    targetType: "manualPath",
    targetId: "manual-handoff",
    reason: "Return a partial manual result with blockers and next steps if no automated route succeeds.",
    allowedForRiskLevels: ["low", "medium", "high", "critical"],
    degradedMode: true,
    requiresApproval: false,
  };

  return [...fallbacks, manualFallback];
}
