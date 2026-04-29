import path from "node:path";
import { fileExists, writeTextFile, writeJsonFile } from "../../core/fs.js";

export function runInitCommand(args: string[]): void {
  const force = args.includes("--force");
  const cwd = process.cwd();
  const projectName = path.basename(cwd);

  const files: Array<{ path: string; content: string | Record<string, unknown> }> = [
    {
      path: path.join(cwd, "AGENTS.md"),
      content: `# ${projectName} Agent Notes

Project-specific guidance for DevLab and other runners.
`,
    },
    {
      path: path.join(cwd, ".dev", "project.json"),
      content: {
        name: projectName,
        packageManager: "npm",
        defaultBranch: "main",
        commands: {
          install: "npm install",
          test: "npm test",
          lint: "npm run lint",
          build: "npm run build",
          typecheck: "npm run typecheck",
        },
        riskRules: {
          schemaChangesRequireApproval: true,
          deployRequiresApproval: true,
          secretChangesRequireApproval: true,
        },
      },
    },
    {
      path: path.join(cwd, ".dev", "commands.md"),
      content: `# Project Commands

- install: \`npm install\`
- test: \`npm test\`
- lint: \`npm run lint\`
- build: \`npm run build\`
- typecheck: \`npm run typecheck\`
`,
    },
    {
      path: path.join(cwd, ".dev", "agent-overrides.md"),
      content: `# Agent Overrides

Add project-specific runner constraints here.

Environment resources and agent definitions now live in:
\`~/.devlab/config/resources.local.json\`

Use:
- \`devlab resources add\`
- \`devlab resources list\`
- \`devlab doctor\`
`,
    },
  ];

  for (const entry of files) {
    if (fileExists(entry.path) && !force) {
      throw new Error(`Refusing to overwrite existing file: ${entry.path}. Re-run with --force if you want to replace it.`);
    }
  }

  for (const entry of files) {
    if (typeof entry.content === "string") {
      writeTextFile(entry.path, entry.content);
    } else {
      writeJsonFile(entry.path, entry.content);
    }
  }

  console.log(`Initialized DevLab adapter files in ${cwd}`);
}
