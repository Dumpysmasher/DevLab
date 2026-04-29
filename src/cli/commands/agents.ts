import { loadResourceGraph } from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";

export async function runAgentsCommand(args: string[]): Promise<void> {
  const [subcommand, agentId] = args;
  const resources = loadResourceGraph();

  switch (subcommand) {
    case "list":
      console.log("Agents");
      for (const agent of resources.graph.config.agents) {
        console.log(`  - ${agent.id}: ${agent.displayName}`);
      }
      return;
    case "doctor":
    case "status": {
      const report = await runDoctor(resources.graph);
      const entries = agentId ? report.agents.filter((entry) => entry.id === agentId) : report.agents;
      if (agentId && entries.length === 0) {
        throw new Error(`Unknown agent: ${agentId}`);
      }
      console.log("Agents");
      for (const entry of entries) {
        console.log(`  - ${entry.id}: ${entry.status} ${entry.summary}`);
        for (const warning of entry.warnings ?? []) {
          console.log(`    warning: ${warning}`);
        }
      }
      return;
    }
    default:
      throw new Error("Usage: devlab agents <list|doctor|status> [agent-id]");
  }
}
