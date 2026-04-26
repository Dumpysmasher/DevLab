# Agent Overrides

Project-specific rules and overrides for agents.

## Default Overrides

These are the most important rules for this project:

- [ ] **Never edit generated files**: Build output in `dist/`, `build/`, `.next/` is generated. Always edit source.
- [ ] **Ask before adding dependencies**: Every new npm package needs approval (size, licensing, supply chain).
- [ ] **Schema changes require planning**: Database schema changes must be discussed with team first.
- [ ] **Auth/secrets always require approval**: Never hardcode keys or change auth logic without explicit approval.
- [ ] **Run all checks before completing**: `npm test`, `npm run lint`, `npm run build` must all pass.

## Repo-Specific Notes

### File Naming and Structure

- Use `camelCase` for variables, functions, and files
- Use `PascalCase` for React components and classes
- Group related files in same-named folders (e.g., `auth/Auth.tsx`, `auth/auth.utils.ts`)

### Testing

- Unit tests live alongside source files: `Component.tsx` and `Component.test.tsx`
- E2E tests are in `tests/e2e/`
- Tests must pass before merge; coverage should not decrease

### Database

- Migrations are in `db/migrations/`
- Always run migrations on correct database
- Test migrations locally before production

### Environment

- Never commit `.env` files; use `.env.example` as template
- Environment variables are loaded from `.env.local` (development) and platform-specific vars (production)

### Performance

- Watch out for N+1 queries in API endpoints
- Always paginate large result sets
- Use caching for frequently-accessed data

### Security

- Never log sensitive data (passwords, tokens, API keys)
- Sanitize user input before storing
- Use parameterized queries (not string interpolation) for database

## Approval Matrix

| Action | Approval | Notes |
|--------|----------|-------|
| New NPM package | Required | Check size, licensing, maintenance |
| Database schema change | Required | Breaking change to data model |
| Auth/secrets change | Required | Never take risks with security |
| API endpoint addition | Recommended | Discuss design and backwards compatibility |
| Large refactor (>500 lines) | Recommended | Prevent merge conflicts and misunderstandings |
| Build/deployment config | Required | Changes to build can break deployments |

---

**Edit this file** to match your project's actual requirements during `devlab init`.
