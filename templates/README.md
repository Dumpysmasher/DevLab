# Templates

Starter templates for project adapters.

## Overview

Templates help teams quickly set up DevLab for new projects by providing:
- **AGENTS.md** — Project guidance for agents
- **.dev/project.json** — Project metadata and commands
- **.dev/commands.md** — Command reference guide
- **.dev/agent-overrides.md** — Project-specific rules

These templates are copied into your project during `devlab init` and can be customized.

## Files

### project-adapter/

Starter templates for a typical project:

- **[AGENTS.md](project-adapter/AGENTS.md)** — Project overview and hard rules for agents
  - Fill in: project name, key technologies, architecture links, hard rules, known pitfalls
  
- **[.dev/project.json](project-adapter/.dev/project.json)** — Project metadata
  - Specify: name, types, languages, package manager, commands, risk rules
  
- **[.dev/commands.md](project-adapter/.dev/commands.md)** — Command reference
  - Documents: setup, dev, testing, database, deployment commands
  
- **[.dev/agent-overrides.md](project-adapter/.dev/agent-overrides.md)** — Agent rules
  - Specifies: hard rules, file conventions, testing expectations, approval matrix

## Using Templates

### During `devlab init`

When you run `devlab init` in a project:

```bash
$ cd my-project
$ devlab init

DevLab will:
1. Check if adapter files exist
2. If not, offer to create them from templates
3. Ask you to fill in project-specific information
4. Save to .dev/ and root directory
```

### Manual Setup

If you want to set up manually:

1. Copy template files to your project:
   ```bash
   cp -r templates/project-adapter/* my-project/
   ```

2. Edit each file with your project's information:
   - `AGENTS.md` — Project overview and rules
   - `.dev/project.json` — Commands and metadata
   - `.dev/commands.md` — Command documentation
   - `.dev/agent-overrides.md` — Project-specific rules

3. Commit to your repository

## Customizing Templates

The templates in `templates/project-adapter/` are examples. Real projects should:

1. **Copy and customize** for your specific needs
2. **Document your project** (architecture, conventions, tests)
3. **Update hard rules** to match your standards
4. **Keep commands current** as your build system evolves
5. **Add approval requirements** for risky operations

### Example: Node.js Project

For a TypeScript + Node.js project, you might customize:

```json
{
  "name": "my-api",
  "projectTypes": ["backend"],
  "primaryLanguages": ["typescript"],
  "packageManager": "npm",
  "commands": {
    "install": "npm install",
    "dev": "npm run dev",
    "test": "npm test",
    "lint": "npm run lint",
    "build": "npm run build",
    "typecheck": "npm run typecheck"
  }
}
```

### Example: React Project

For a React + TypeScript project:

```json
{
  "name": "my-app",
  "projectTypes": ["web"],
  "primaryLanguages": ["typescript"],
  "packageManager": "pnpm",
  "commands": {
    "install": "pnpm install",
    "dev": "pnpm dev",
    "test": "pnpm test",
    "build": "pnpm build",
    "typecheck": "pnpm typecheck"
  }
}
```

## Best Practices

1. **Keep templates simple** — Don't add project-specific stuff; let `devlab init` fill in details
2. **Use comments** — In JSON, add `_comments` fields to explain non-obvious fields
3. **Match reality** — Ensure AGENTS.md and commands actually match your project
4. **Update regularly** — When your build process changes, update the template and .dev/ files
5. **Version control** — Commit .dev/ files to git so the team stays in sync

## See Also

- [AGENTS.md system](../systems/project-adapter.md) — How project adapters work
- [Project adapter](../systems/project-adapter.md) — System-level documentation
- [Workflows](../workflows/) — How DevLab uses project adapter info
