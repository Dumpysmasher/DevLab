#!/usr/bin/env node
import { runAgentsCommand } from "./commands/agents.js";
import { runDoctorCommand } from "./commands/doctor.js";
import { runHandoffCommand } from "./commands/handoff.js";
import { runInitCommand } from "./commands/init.js";
import { runModelRuntimesCommand } from "./commands/modelRuntimes.js";
import { runNodesCommand } from "./commands/nodes.js";
import { runResourcesCommand } from "./commands/resources.js";
import { runStatusCommand } from "./commands/status.js";
import { runTaskCommand } from "./commands/task.js";

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);

  switch (command) {
    case "init":
      runInitCommand(args);
      break;
    case "doctor":
      await runDoctorCommand();
      break;
    case "task":
      await runTaskCommand(args);
      break;
    case "handoff":
      await runHandoffCommand(args);
      break;
    case "status":
      runStatusCommand(args);
      break;
    case "resources":
      await runResourcesCommand(args);
      break;
    case "nodes":
      await runNodesCommand(args);
      break;
    case "agents":
      await runAgentsCommand(args);
      break;
    case "model-runtimes":
      await runModelRuntimesCommand(args);
      break;
    case undefined:
    case "--help":
    case "-h":
      printHelp();
      break;
    default:
      throw new Error(`Unknown command: ${command}`);
  }
}

function printHelp(): void {
  console.log(`DevLab v0.3

Commands:
  devlab init [--force]
  devlab doctor
  devlab task "<task description>" [--allow-dirty] [--agent <agent-id>]
  devlab handoff submit <task-id> [--file <path> | --paste] [--status <status>]
  devlab status [task-id]
  devlab resources <list|show|add|remove|doctor|status>
  devlab nodes <list|doctor|status>
  devlab agents <list|doctor|status> [agent-id]
  devlab model-runtimes <list|doctor|status> [runtime-id]
`);
}

main().catch((error) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
