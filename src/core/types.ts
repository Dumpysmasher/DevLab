export type RiskLevel = "low" | "medium" | "high" | "critical";
export type ComplexityLevel = "simple" | "medium" | "complex" | "very_complex";
export type TaskStatus = "created" | "in_progress" | "blocked" | "completed" | "failed" | "cancelled";
export type RunnerStatus =
  | "success"
  | "done"
  | "partial_success"
  | "failed"
  | "blocked_needs_approval"
  | "blocked_missing_capability"
  | "blocked_rate_limited"
  | "blocked_auth_failed"
  | "cancelled";
export type FinalStatus =
  | "success"
  | "success_with_warnings"
  | "partial_success"
  | "blocked"
  | "failed"
  | "cancelled";

export type CostTier = "local" | "free" | "low" | "medium" | "high" | "expensive";
export type ResourceState =
  | "available"
  | "unavailable"
  | "offline"
  | "degraded"
  | "missing"
  | "needs-start"
  | "auth-failed"
  | "rate-limited"
  | "workspace-missing"
  | "tool-missing"
  | "model-missing"
  | "unknown";

export interface ProjectAdapter {
  name: string;
  projectTypes?: string[];
  primaryLanguages?: string[];
  packageManager?: "npm" | "pnpm" | "yarn" | "uv" | "pip" | "cargo" | "other";
  defaultBranch?: string;
  importantPaths?: Record<string, string>;
  commands?: {
    install?: string;
    dev?: string;
    test?: string;
    lint?: string;
    build?: string;
    typecheck?: string;
    format?: string;
  };
  riskRules?: {
    schemaChangesRequireApproval?: boolean;
    deployRequiresApproval?: boolean;
    secretChangesRequireApproval?: boolean;
  };
}

export interface WorkspaceProfile {
  id: string;
  repoRoot?: string;
  worktreeRoot?: string;
  projectName?: string;
  gitAvailable?: boolean;
  writable?: boolean;
}

export interface NodeConnection {
  type: "local" | "ssh" | "http" | "manual" | "unknown";
  host?: string;
  user?: string;
  baseUrl?: string;
}

export interface NodeProfile {
  id: string;
  displayName: string;
  accessMode: "local" | "ssh" | "http-only" | "manual" | "saas-local-surface" | "unknown";
  resourceRoles: Array<"execution" | "model-host" | "agent-surface" | "coordination" | "network-gateway" | "storage" | "manual">;
  os?: string[];
  connection?: NodeConnection;
  capabilities: string[];
  limitations?: string[];
  workspaceProfiles?: WorkspaceProfile[];
  alwaysOn?: boolean;
}

export interface ModelProfile {
  id: string;
  displayName: string;
  family?: string;
  capabilities: string[];
  qualityTier?: "basic" | "strong" | "frontier";
  notes?: string[];
}

export interface ModelRuntimeProfile {
  id: string;
  displayName: string;
  modelId: string;
  runtimeType: "ollama" | "openai-compatible" | "provider-api" | "manual" | "other";
  endpoint?: {
    type: "http" | "manual";
    baseUrl?: string;
  };
  hostingNodeId?: string;
  localSurfaceNodeId?: string;
  capabilities: string[];
  costTier: CostTier;
  marginalCost: "none" | "low" | "medium" | "high";
  allowedRiskLevels: RiskLevel[];
  degradedAllowed?: boolean;
  smokeTestPrompt?: string;
}

export interface HarnessProfile {
  id: string;
  displayName: string;
  mode: "manual" | "advisory" | "assisted" | "agentic";
  toolControlLevel: "none" | "limited" | "full";
  editBehavior: "none" | "patch" | "workspace-write";
  approvalIntegration: boolean;
  sandboxing: "none" | "devlab-guarded" | "external";
  supportsRepoContext?: boolean;
  supportsJsonOutput?: boolean;
  availabilityCheck?: {
    program: string;
    args?: string[];
  };
}

export interface ProviderServiceProfile {
  id: string;
  displayName: string;
  provider: string;
  serviceType: "saas-agent" | "provider-api" | "subscription" | "manual";
  costTier: CostTier;
  controllability: "manual" | "limited" | "high";
  auth?: {
    type: "env" | "command" | "manual" | "none";
    envVar?: string;
    program?: string;
    args?: string[];
  };
}

export interface AgentDependencySet {
  agentNodeId?: string;
  localSurfaceNodeId?: string;
  executionNodeIds?: string[];
  modelId?: string;
  modelRuntimeId?: string;
  harnessId: string;
  providerServiceId?: string;
  manualSurface?: boolean;
}

export interface AgentProfile {
  id: string;
  displayName: string;
  provider: string;
  capabilities: string[];
  roleFit?: string[];
  costTier: CostTier;
  riskAllowance: RiskLevel[];
  controllability: "manual" | "limited" | "high";
  preferredExecutionNodeId?: string;
  dependencies: AgentDependencySet;
  availabilityCheck?: {
    program: string;
    args?: string[];
  };
  notes?: string[];
}

export interface ResourceConfig {
  version: "0.3";
  nodes: NodeProfile[];
  models: ModelProfile[];
  modelRuntimes: ModelRuntimeProfile[];
  harnesses: HarnessProfile[];
  providerServices: ProviderServiceProfile[];
  agents: AgentProfile[];
}

export interface ResourceHealth {
  id: string;
  resourceType: "node" | "model" | "modelRuntime" | "harness" | "providerService" | "agent";
  status: ResourceState;
  summary: string;
  checkedAt: string;
  warnings?: string[];
  details?: Record<string, unknown>;
}

export interface DependencyStatusSnapshot {
  nodeStatuses: Record<string, ResourceState>;
  runtimeStatuses: Record<string, ResourceState>;
  harnessStatuses: Record<string, ResourceState>;
  providerServiceStatuses: Record<string, ResourceState>;
  agentStatuses: Record<string, ResourceState>;
}

export interface ResourceGraph {
  config: ResourceConfig;
  nodesById: Map<string, NodeProfile>;
  modelsById: Map<string, ModelProfile>;
  modelRuntimesById: Map<string, ModelRuntimeProfile>;
  harnessesById: Map<string, HarnessProfile>;
  providerServicesById: Map<string, ProviderServiceProfile>;
  agentsById: Map<string, AgentProfile>;
}

export interface DoctorReport {
  generatedAt: string;
  nodes: ResourceHealth[];
  models: ResourceHealth[];
  modelRuntimes: ResourceHealth[];
  harnesses: ResourceHealth[];
  providerServices: ResourceHealth[];
  agents: ResourceHealth[];
}

export interface RoleAssignment {
  role: "manager" | "implementer" | "reviewer" | "tester" | "summarizer";
  agentId: string;
}

export interface TypedFallbackEntry {
  targetType: "agent" | "modelRuntime" | "executionNodeOverride" | "manualPath" | "providerServiceConstraint";
  targetId: string;
  reason: string;
  allowedForRiskLevels: RiskLevel[];
  degradedMode: boolean;
  requiresApproval: boolean;
}

export interface RoutingProposal {
  taskId: string;
  riskLevel: RiskLevel;
  complexityLevel: ComplexityLevel;
  requiredCapabilities: string[];
  selectedAgent: string;
  selectedExecutionNode: string;
  assignedRoles: RoleAssignment[];
  allowedTools: string[];
  requiresApproval: boolean;
  fallbackPlan: TypedFallbackEntry[];
  reason: string;
  selectedModelRuntime?: string;
  selectedHarness?: string;
  selectedProviderService?: string;
  selectedModel?: string;
}

export interface ValidatorResult {
  status: "accepted" | "accepted-with-warnings" | "modified" | "requires-approval" | "rejected";
  decision: "allow" | "allow-with-warnings" | "modify" | "ask" | "deny";
  requiredApprovals: string[];
  warnings: string[];
  modifications: string[];
  reason: string;
}

export interface AgentAvailability {
  agent_id: string;
  available: boolean;
  source: "doctor" | "manual_override" | "inferred";
  summary: string;
  checked_at: string;
  status: ResourceState;
}

export interface AgentSelection {
  agent_id: string;
  source: "forced" | "default" | "heuristic";
  reason: string;
  available: boolean;
  cost_tier: CostTier;
}

export interface TaskPacket {
  task_id: string;
  title: string;
  raw_user_request: string;
  active_project_root: string;
  goal: string;
  non_goals?: string[];
  assumptions?: string[];
  constraints?: string[];
  affected_areas?: string[];
  risk_level: RiskLevel;
  complexity_level: ComplexityLevel;
  architecture_mode: boolean;
  execution_mode: "assisted_execution";
  required_capabilities: string[];
  selected_agent: string;
  selected_execution_node: string;
  selected_model_runtime?: string;
  selected_model?: string;
  selected_harness?: string;
  selected_provider_service?: string;
  selected_agent_details?: AgentSelection[];
  agent_availability?: AgentAvailability[];
  routing_summary?: string;
  routing_proposal: RoutingProposal;
  validator_result: ValidatorResult;
  assigned_roles: RoleAssignment[];
  allowed_tools: string[];
  approval_gates: string[];
  test_plan: string[];
  fallback_plan: TypedFallbackEntry[];
  dependency_status_snapshot: DependencyStatusSnapshot;
  status: TaskStatus;
  created_at: string;
  updated_at?: string;
}

export interface ContextBundle {
  context_bundle_id: string;
  task_id: string;
  active_project_root: string;
  project_summary: string;
  relevant_files: string[];
  relevant_docs: string[];
  commands?: ProjectAdapter["commands"];
  current_errors_or_logs?: string;
  architecture_notes?: string;
  known_pitfalls?: string[];
  git_status: string;
  git_diff: string;
  recent_related_execution_records: string[];
  redactions_applied: Array<{
    path: string;
    pattern: string;
    reason: string;
  }>;
  created_at: string;
  project_adapter?: ProjectAdapter;
  adapter_files?: Record<string, string>;
  file_tree_summary?: string;
}

export interface CheckResult {
  name:
    | "worktree_state"
    | "diff_required"
    | "forbidden_paths"
    | "secret_scan"
    | "test"
    | "lint"
    | "build"
    | "typecheck";
  command: string;
  status: "passed" | "failed" | "skipped" | "missing";
  duration_ms: number;
  output_summary: string;
  output: string;
  exit_code: number;
  details?: string[];
}

export interface RunnerResult {
  runner_id: string;
  status: RunnerStatus;
  summary: string;
  agent_id?: string;
  files_changed?: string[];
  commands_run?: string[];
  tests_run?: Array<{
    command: string;
    status: "passed" | "failed";
    output?: string;
  }>;
  approvals_requested?: string[];
  errors?: string[];
  confidence?: number;
  follow_up_recommendations?: string[];
  raw_log_path?: string;
  known_risks?: string[];
}

export interface TaskSession {
  task_id: string;
  title: string;
  project_root: string;
  repo_name: string;
  task_dir: string;
  branch_name: string;
  worktree_path: string;
  prompt_path: string;
  result_template_path: string;
  runner_output_path: string;
  task_packet_path: string;
  context_bundle_path: string;
  execution_record_path: string;
  summary_path: string;
  selected_agent_id?: string;
  selected_execution_node_id?: string;
  created_at: string;
}

export interface ExecutionRecord {
  task_id: string;
  task_summary: string;
  start_time: string;
  end_time?: string;
  active_project?: string;
  branch?: string;
  worktree_path?: string;
  git_status?: string;
  git_diff_stat?: string;
  git_diff?: string;
  selected_execution_node?: string;
  selected_agent?: string;
  selected_model_runtime?: string;
  selected_model?: string;
  selected_harness?: string;
  selected_provider_service?: string;
  assigned_roles?: RoleAssignment[];
  routing_manager_backend?: "deterministic";
  routing_proposal?: RoutingProposal;
  validator_result?: ValidatorResult;
  dependency_status_snapshot?: DependencyStatusSnapshot;
  fallbacks_used?: TypedFallbackEntry[];
  degraded_mode_used?: boolean;
  approval_status?: "not-required" | "required" | "granted" | "denied";
  tools_used?: string[];
  files_changed?: string[];
  commands_run?: string[];
  tests_run?: Array<{
    command: string;
    status: string;
    duration_ms?: number;
    output_summary?: string;
  }>;
  approvals_requested?: string[];
  approvals_granted?: string[];
  failures_encountered?: string[];
  final_status: FinalStatus;
  summary_of_changes?: string;
  known_risks?: string[];
  follow_up_notes?: string;
  runner_output?: {
    source: "task-file" | "external-file" | "stdin";
    source_path?: string;
    prompt_path: string;
    raw_text: string;
    parsed_result?: RunnerResult;
  };
  quality_gates?: CheckResult[];
}
