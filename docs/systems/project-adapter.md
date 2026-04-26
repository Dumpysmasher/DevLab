# Project Adapter

## Purpose

A **project adapter** tells DevLab how to understand and operate on the active project.

It is a set of committed files in the project repo that declare:
- project overview and conventions
- hard rules and constraints
- available commands
- testing expectations
- agent behavior overrides

DevLab should ask before adding adapter files to existing projects. Repos created from a DevLab template can include adapters automatically.

## Default Adapter Files

Recommended default files under project root or `.dev/` directory:

```
AGENTS.md
.dev/
  project.json
  commands.md
  agent-overrides.md
```

## AGENTS.md

Repo-specific agent rules visible to AI coding agents.

Should include:

- **Project Overview** — What this project is and does
- **Hard Rules** — Absolute constraints ("never edit generated files")
- **Files/Directories to Avoid** — What agents should not touch
- **Architecture Docs to Read First** — Key design docs
- **Testing Expectations** — How to run tests, what tests matter
- **Style Conventions** — Code style, naming, etc.
- **Approval Requirements** — What requires human review
- **Known Pitfalls** — Common mistakes, gotchas

This is a **human-readable guide** for AI agents.

## .dev/project.json

Machine-readable project metadata.

Example:

```json
{
  "name": "example-project",
  "projectTypes": ["web", "backend"],
  "primaryLanguages": ["typescript"],
  "packageManager": "pnpm",
  "defaultBranch": "main",
  "importantPaths": {
    "docs": "docs/",
    "src": "src/",
    "tests": "tests/"
  },
  "commands": {
    "install": "pnpm install",
    "dev": "pnpm dev",
    "test": "pnpm test",
    "lint": "pnpm lint",
    "build": "pnpm build"
  },
  "riskRules": {
    "schemaChangesRequireApproval": true,
    "deployRequiresApproval": true,
    "secretChangesRequireApproval": true
  }
}
```

DevLab reads this to:
- understand project structure
- know what commands are available
- know which actions require approval

## .dev/commands.md

Human/agent-readable command guide.

Should include:

- **Setup** — How to set up dev environment
- **Development** — How to run dev server
- **Checks** — How to run tests, lint, type-check, build
- **Database** — How to migrate, seed, reset database
- **Deployment** — How to deploy (if applicable)
- **Known Caveats** — Command quirks, gotchas

Example:

```markdown
## Setup

\`\`\`
pnpm install
pnpm db:reset
\`\`\`

## Development

\`\`\`
pnpm dev
\`\`\`

Open http://localhost:3000

## Checks

\`\`\`
pnpm test       # run tests
pnpm lint       # run linter
pnpm build      # run build
\`\`\`

All three should pass before committing.

...
```

## .dev/agent-overrides.md

Project-specific modifications to global agent behavior.

Examples:

```markdown
## Default Overrides

- Never edit generated files unless explicitly instructed.
- Ask before changing database schema.
- Ask before changing auth/security logic.
- Ask before adding large dependencies.
- Run configured checks before reporting success.

## Repo-Specific Notes

- Frontend and backend live in separate apps (src-frontend/ and src-backend/).
- Database migrations must be reviewed by ops.
- TypeScript strict mode is required.
```

## Project Adapter is Committed

The adapter files are **committed to the project repo**, not stored by DevLab globally.

This allows:
- each project to define its own conventions
- version control of project rules (changes are tracked)
- sharing of conventions with team
- different DevLab versions to respect same adapter

## v0.1 Project Adapter

For v0.1, DevLab should:

1. Check if adapter files exist
2. If they exist, read them
3. If they don't exist but project.json doesn't exist, try to infer defaults (package.json, git, etc.)
4. If user runs `devlab init`, offer to create adapter files (ask first for existing projects)
5. Use adapter files to inform routing, commands, and approvals

See [../templates/project-adapter/](../templates/project-adapter/) for template files.
