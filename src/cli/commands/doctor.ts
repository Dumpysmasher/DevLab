import { loadProjectAdapter } from "../../core/config.js";
import { getRepoInfo } from "../../core/repo.js";
import { loadResourceGraph } from "../../resources/config.js";
import { runDoctor } from "../../resources/doctor.js";

export async function runDoctorCommand(): Promise<void> {
  try {
    const repo = getRepoInfo(process.cwd());
    console.log(`Project`);
    console.log(`  - repo: ok ${repo.root}`);
    try {
      const project = loadProjectAdapter(repo.root);
      console.log(`  - project adapter: ${project.source}${project.path ? ` (${project.path})` : ""}`);
      if (project.adapter.commands?.test) {
        console.log(`  - test command: ${project.adapter.commands.test}`);
      }
    } catch (error) {
      console.log(`  - project adapter: error ${(error as Error).message}`);
    }
  } catch (error) {
    console.log(`Project`);
    console.log(`  - repo: unavailable ${(error as Error).message}`);
  }

  const resources = loadResourceGraph();
  console.log(`Resources`);
  console.log(`  - source: ${resources.source}${resources.path ? ` (${resources.path})` : ""}`);

  const report = await runDoctor(resources.graph);
  printGroup("Nodes", report.nodes);
  printGroup("Model runtimes", report.modelRuntimes);
  printGroup("Harnesses", report.harnesses);
  printGroup("Provider services", report.providerServices);
  printGroup("Agents", report.agents);
}

function printGroup(title: string, entries: Array<{ id: string; status: string; summary: string; warnings?: string[] }>): void {
  console.log(title);
  if (entries.length === 0) {
    console.log("  - none declared");
    return;
  }

  for (const entry of entries) {
    console.log(`  - ${entry.id}: ${entry.status} ${entry.summary}`);
    for (const warning of entry.warnings ?? []) {
      console.log(`    warning: ${warning}`);
    }
  }
}
