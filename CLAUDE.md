# claude-mods

This repo is a Claude Code plugin marketplace. Every mod lives in `plugins/<mod-name>/` with its own `.claude-plugin/plugin.json`.

- When adding or renaming a mod, keep `.claude-plugin/marketplace.json` in sync: the `name`, `source`, and `version` must match the mod's `plugin.json`.
- Bump `version` in both `plugin.json` and the marketplace entry when a mod changes.
- Use `${CLAUDE_PLUGIN_ROOT}` for paths inside hooks and MCP configs; never hard-code absolute paths.
- Run `claude plugin validate .` and `claude plugin validate plugins/<mod-name>` after changes.
- Skill `description` fields say when to use the skill, with trigger phrases.
