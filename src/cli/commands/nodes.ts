import { loadResourceGraph } from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";

export async function runNodesCommand(args: string[]): Promise<void> {
  const [subcommand] = args;
  const resources = loadResourceGraph();

  switch (subcommand) {
    case "list":
      console.log("Nodes");
      for (const node of resources.graph.config.nodes) {
        console.log(`  - ${node.id}: ${node.displayName}`);
      }
      return;
    case "doctor":
    case "status": {
      const report = await runDoctor(resources.graph);
      console.log("Nodes");
      for (const entry of report.nodes) {
        console.log(`  - ${entry.id}: ${entry.status} ${entry.summary}`);
      }
      return;
    }
    default:
      throw new Error("Usage: devlab nodes <list|doctor|status>");
  }
}
