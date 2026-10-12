# claude-mods

This repo is a Claude Code plugin marketplace. Every mod lives in `plugins/<mod-name>/` with its own `.claude-plugin/plugin.json`. New mods start as a copy of `template/`, which is not listed in the marketplace.

- When adding or renaming a mod, keep `.claude-plugin/marketplace.json` in sync: the `name`, `source`, and `version` must match the mod's `plugin.json`.
- Bump `version` in both `plugin.json` and the marketplace entry when a mod changes.
- Use `${CLAUDE_PLUGIN_ROOT}` for paths inside hooks and MCP configs; never hard-code absolute paths.
- Run `claude plugin validate .` and `claude plugin validate plugins/<mod-name>` after changes.
- Skill `description` fields say when to use the skill, with trigger phrases.

## Hooks modules (code mods)

- A mod with code declares one module in `hooks/hooks.json`: `"modules": ["./register.tsx"]`, exporting `register(on)`. See `template/` and `plugins/typing-drill`.
- Any helper that receives `$` must be a top-level function in the same file; `claude plugin validate` reads the module's source and rejects anything else.
- State read or written through `atom`/`read`/`update` must be declared in the plugin's `types.d.ts` (`interface PluginState`), which `plugin.json` names in `"types"`.
- Gating hooks (`tool.call`) need a `.catch`.
- Try a mod in a live session with `claude --plugin-dir plugins/<mod-name>`.
