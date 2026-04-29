import { loadResourceGraph } from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";

export async function runModelRuntimesCommand(args: string[]): Promise<void> {
  const [subcommand, runtimeId] = args;
  const resources = loadResourceGraph();

  switch (subcommand) {
    case "list":
      console.log("Model runtimes");
      for (const runtime of resources.graph.config.modelRuntimes) {
        console.log(`  - ${runtime.id}: ${runtime.displayName}`);
      }
      return;
    case "doctor":
    case "status": {
      const report = await runDoctor(resources.graph);
      const entries = runtimeId ? report.modelRuntimes.filter((entry) => entry.id === runtimeId) : report.modelRuntimes;
      if (runtimeId && entries.length === 0) {
        throw new Error(`Unknown model runtime: ${runtimeId}`);
      }
      console.log("Model runtimes");
      for (const entry of entries) {
        console.log(`  - ${entry.id}: ${entry.status} ${entry.summary}`);
      }
      return;
    }
    default:
      throw new Error("Usage: devlab model-runtimes <list|doctor|status> [runtime-id]");
  }
}
