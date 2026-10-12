# mod-template

The starting point for a new mod. It is not listed in the marketplace.

## Start a new mod

1. Copy this folder: `cp -r template plugins/<mod-name>`.
2. Replace `mod-template` with `<mod-name>` in `.claude-plugin/plugin.json`,
   `types.d.ts`, `hooks/register.tsx` and this README, and fill in the TODOs.
3. Add the mod to `.claude-plugin/marketplace.json` with
   `"source": "./plugins/<mod-name>"`, the same `version` and `description`.
4. Run `claude plugin validate --strict plugins/<mod-name>` and
   `claude plugin validate --strict .`.
5. Try it: `claude --plugin-dir plugins/<mod-name>`.

## What's here

| Path | Purpose |
|---|---|
| `.claude-plugin/plugin.json` | Manifest: name, version, description, `types` |
| `hooks/hooks.json` | Declares the hooks module |
| `hooks/register.tsx` | The hooks module: `register(on)` |
| `types.d.ts` | Declares the state the module keeps (`PluginState`) |

A mod without code can drop `hooks/` and `types.d.ts` (and `types` from
`plugin.json`) and use `skills/`, `agents/`, `commands/` or `.mcp.json` instead.

## Install

```
/plugin install <mod-name> --marketplace <owner>/<repo>
```
