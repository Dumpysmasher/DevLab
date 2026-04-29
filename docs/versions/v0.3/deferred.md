# v0.3 Deferred and Out of Scope

## Explicitly Out of Scope

v0.3 must not include:

- full GUI resource manager
- full TUI dashboard
- automatic LAN or ZeroTier-wide scanning
- silently trusting auto-discovered endpoints
- automatic installation of Ollama, models, drivers, CUDA, or provider CLIs
- automatic network or firewall configuration
- automatic model server exposure
- model fine-tuning
- model weight management
- secrets management beyond referencing existing auth or config
- production deployment automation
- cloud billing or resource changes
- fully autonomous merge or deploy
- long-running daemon architecture
- full SSH remote execution for arbitrary tasks
- broad MCP integration
- generic tool-use agent loop for all models
- assuming local model equals manager
- assuming manager equals local model
- assuming model runtime has filesystem or shell access
- assuming model node has the repo checked out

v0.3 may include small helper commands and examples for personal setup, but those remain outside core product requirements.

## Non-Blocking Future Work

Consider later, not required for v0.3:

- full GUI dashboard
- TUI resource dashboard
- automatic ZeroTier or LAN scanning
- service auto-start lifecycle
- SSH remote execution for tasks
- persistent worker daemon
- MCP client support
- full model tool-call loop
- model endpoint auth or proxy layer
- encrypted local config
- GitHub PR integration
- cloud GPU node support
- multi-project dashboard