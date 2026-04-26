Build this loop:

devlab task "fix X"

1. detect active repo
2. read project adapter / infer defaults
3. create task packet
4. create branch + worktree
5. build context bundle
6. send task to a runner
7. run tests/checks
8. save execution record
9. show final summary

Start with this repo structure
devlab/
  package.json
  tsconfig.json
  README.md
  docs/
  schemas/
  templates/
  src/
    cli/
      index.ts
      commands/
        init.ts
        doctor.ts
        task.ts
        status.ts
    core/
      paths.ts
      repo.ts
      config.ts
    tasks/
      taskPacket.ts
      taskStore.ts
    context/
      contextBundle.ts
    worktrees/
      worktreeManager.ts
    runners/
      runner.ts
      manualHandoffRunner.ts
    checks/
      checkRunner.ts
    records/
      executionRecord.ts
    policy/
      risk.ts
      approvals.ts
      redaction.ts


      7. Implement the first runner as manual handoff

This is the correct first runner.

Instead of trying to automate Codex/Claude/Copilot immediately, DevLab should generate a prompt like:

You are working in this repo/worktree:
<path>

Task:
<task>

Project context:
...

Rules:
...

Please implement the task. Return:
1. files changed
2. commands run
3. tests run
4. summary
5. risks

Then DevLab prints:

Paste this into Codex / Claude Code / Copilot.
When done, press Enter and DevLab will inspect the diff.


5. Implement worktree isolation

This is the first “real DevLab” feature.

For each task:

branch: devlab/<task-id>-<slug>
worktree: ~/.devlab/worktrees/<project>/<task-id>-<slug>

Commands:

git worktree add -b devlab/task-id-slug <path>

If the repo is dirty, either warn or refuse unless the user passes --allow-dirty.


4. Implement task packets

When the user runs:

devlab task "Fix the BLE graph bug"

Create a task packet with context.

6. Implement context bundle

This should produce a Markdown or JSON file that a runner can use.

For v0.1, include:

task packet
repo name
git branch
project adapter
AGENTS.md
.dev/commands.md
relevant file tree summary
git status
user request

Do not try to summarize the whole repo yet. Just gather enough structured context.

1. Bootstrap the CLI

Use Node/TypeScript with commander or yargs.

Initial commands:

devlab init
devlab doctor
devlab task "..."
devlab status

Do not build routing yet. Do not build multi-agent support yet.

2. Implement devlab init

This should create project adapter files in the current repo:

AGENTS.md
.dev/project.json
.dev/commands.md
.dev/agent-overrides.md

But for existing repos, it should ask before writing.

For now, .dev/project.json can be simple:

{
  "name": "example-project",
  "packageManager": "npm",
  "defaultBranch": "main",
  "commands": {
    "install": "npm install",
    "test": "npm test",
    "lint": "npm run lint",
    "build": "npm run build"
  },
  "riskRules": {
    "schemaChangesRequireApproval": true,
    "deployRequiresApproval": true,
    "secretChangesRequireApproval": true
  }
}

8. Implement check runner

Read .dev/project.json.

Run available commands:

test
lint
build

For v0.1, make them opt-in or ask before running if missing/unknown.

Example:

devlab task "..." --check test
devlab task "..." --check lint --check build

Later, automatic.

9. Implement execution records

After each task, save:

~/.devlab/tasks/<task-id>/task-packet.json
~/.devlab/tasks/<task-id>/context-bundle.md
~/.devlab/tasks/<task-id>/execution-record.json
~/.devlab/tasks/<task-id>/summary.md

Record:

files changed
commands run
tests run
pass/fail
branch
worktree path
runner used
known risks
final status
10. Add redaction early

Before anything is sent to a runner, block obvious sensitive files:

.env
.env.*
*.pem
*.key
id_rsa
credentials.json
secrets.*

Also redact common token patterns in logs.