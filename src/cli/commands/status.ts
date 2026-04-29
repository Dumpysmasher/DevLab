import { getCurrentTaskId } from "../../tasks/taskStore.js";
import { loadExecutionRecord, loadTaskSession } from "../../tasks/taskStore.js";

export function runStatusCommand(args: string[]): void {
  const taskId = args[0] ?? getCurrentTaskId();
  if (!taskId) {
    console.log("No active task.");
    return;
  }

  const session = loadTaskSession(taskId);
  const record = loadExecutionRecord(taskId);

  console.log(`Task: ${taskId}`);
  console.log(`Title: ${session.title}`);
  console.log(`Worktree: ${session.worktree_path}`);
  if (session.selected_agent_id) {
    console.log(`Selected agent: ${session.selected_agent_id}`);
  }
  if (session.selected_execution_node_id) {
    console.log(`Selected execution node: ${session.selected_execution_node_id}`);
  }
  console.log(`Prompt: ${session.prompt_path}`);
  console.log(`Result file: ${session.result_template_path}`);

  if (!record) {
    console.log("Status: awaiting manual runner result");
    return;
  }

  console.log(`Status: ${record.final_status}`);
  if (record.routing_proposal?.reason) {
    console.log(`Routing: ${record.routing_proposal.reason}`);
  }
  if (record.validator_result) {
    console.log(`Validator: ${record.validator_result.status}`);
  }
  console.log(`Files changed: ${record.files_changed?.length ?? 0}`);
  if (record.quality_gates?.length) {
    console.log("Checks:");
    for (const check of record.quality_gates) {
      console.log(`  - ${check.name}: ${check.status}`);
    }
  }
  console.log(`Summary: ${session.summary_path}`);
  console.log(`Execution record: ${session.execution_record_path}`);
}
