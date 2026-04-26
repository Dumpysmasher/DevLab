# Open Questions

These 13 open areas do not need to block northstar documentation or v0.1 implementation, but should be revisited before implementation or before they become critical.

## Implementation Details

1. **Exact CLI command API** — What is the detailed command grammar and options?

2. **First automated runner implementation** — Should we start with Codex adapter, Claude Code adapter, or pure manual handoff MVP?

3. **Local manager model choice** — Which local model framework? (Ollama, LM Studio, llama.cpp, etc.)

4. **Local manager runtime** — Does local manager run embedded in CLI, as separate daemon, or both?

## Integration and Automation

5. **Copilot automation surfaces** — How do we safely detect and automate Copilot? Are there stable automation APIs?

6. **Claude Code stable CLI automation** — Does Claude Code expose a stable CLI interface for DevLab to invoke?

7. **Codex invocation wrapping** — How should we wrap Codex API invocation and error handling?

## Configuration and Security

8. **Sensitive local config storage** — How to store encrypted or sensitive local config? Encrypted JSON? OS keyring? Both?

## Extensibility

9. **Plugin extensions** — Should DevLab support plugin extensions? If so, what is the plugin model?

## Schema and Data

10. **JSON Schema vs Zod vs both** — Should we use JSON Schema, Zod type definitions, or both for validation?

11. **Context size and passing strategy** — How much context to pass to each agent? Token budget? Summarization strategy?

## Complexity and Scale

12. **Large repo summarization** — How to safely and accurately summarize large codebases for runner context?

13. **Generated files and monorepos** — How to handle generated code, build artifacts, and monorepo structures?

---

These questions should be resolved during development, not before design. They are noted here for visibility.
