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
  selected_agents: string[];
  selected_node: "local";
  allowed_tools: string[];
  approval_gates: string[];
  test_plan: string[];
  fallback_plan: string;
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
  selected_node?: string;
  agent_assignments?: string[];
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
  fallbacks_used?: string[];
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
