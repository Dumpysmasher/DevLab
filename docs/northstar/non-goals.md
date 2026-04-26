# Non-Goals

DevLab should **not** become:

- **a general project management app** — DevLab is task-focused, not portfolio-focused
- **a portfolio tracker for all projects** — DevLab handles one project at a time
- **a replacement for Git** — DevLab uses Git; does not replace it
- **a replacement for VS Code** — DevLab is a CLI companion, not an editor replacement
- **a cloud deployment platform by default** — Local-first; cloud integration is optional
- **a secret manager** — DevLab redacts secrets but does not manage them
- **a fully autonomous production operator without explicit authorization** — DevLab asks for approval on risky actions
- **a system that always uses the most expensive model** — DevLab uses cheapest sufficient agent
- **a system that assumes one permanent machine setup** — Nodes are flexible; machines may be added/removed

DevLab may integrate with those categories later, but they are not core identity.

## Boundary Examples

| Not This | Not Instead | This | Why |
|----------|-----------|------|-----|
| Project portfolio dashboard | Portfolio tracker | One active project at a time | DevLab focuses on one task, not many |
| Issue tracker | Milestone/backlog system | Task input as natural language | Task-driven, not issue-driven |
| Always Claude | Always Codex | Cheapest sufficient agent | Cost-aware, not provider-locked |
| Production deployment | Auto-deploy | Approval gates on production | User controls risky actions |
| Global state store | Shared config across projects | Project-local adapter files | Each project may have different conventions |
| Full local model automation | Always local | Local-first, cloud when needed | Pragmatic hybrid approach |

DevLab is **ambitious but narrowly focused**.
