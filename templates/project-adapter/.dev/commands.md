# Commands

Human and agent-readable reference for available commands.

## Setup

Get the project running locally:

```bash
# Initial setup
npm install

# Verify everything works
npm run doctor  # if available
npm test
```

## Development

Commands for active development:

```bash
# Start development server
npm run dev

# TypeScript type checking
npm run typecheck

# Format code
npm run format

# Lint code
npm run lint
```

## Quality Checks

Commands to run before submitting code:

```bash
# Run all checks
npm run check  # if available

# Or run individually:
npm run lint          # Linting
npm run typecheck     # Type checking
npm test              # Unit tests
npm run test:e2e      # E2E tests (if available)
npm run build         # Build
```

## Database (if applicable)

```bash
# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed

# Reset database
npm run db:reset

# View database
npm run db:studio  # if available (Prisma Studio, etc.)
```

## Deployment

```bash
# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:prod

# Check deployment status
npm run deploy:status
```

## Debugging

```bash
# Enable debug logging
DEBUG=* npm run dev

# Run specific test file
npm test -- --testPathPattern=auth

# Run with coverage
npm test -- --coverage
```

## Known Caveats

- **Windows WSL2**: If using WSL2, ensure project is on WSL filesystem (not Windows mounted drives)
- **Node version**: Project requires Node [version] (check .nvmrc)
- **Package manager**: Use `npm` (not yarn or pnpm) to avoid lock file conflicts
- **Port conflicts**: Dev server uses port 3000; make sure it's available
- **Environment variables**: Copy `.env.example` to `.env.local` before running dev server

---

For agent use: see `AGENTS.md` for hard rules and approval requirements.
