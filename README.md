# claude-mods

A Claude Code plugin marketplace. Each mod is a self-contained plugin under `plugins/`.

## Mods

| Mod | What it does |
|---|---|
| [typing-drill](plugins/typing-drill) | While Claude implements a feature, it queues the most instructive snippets of the new code as typing exercises you type in a pane. |

## Layout

```
.claude-plugin/
  marketplace.json        # lists every mod in this repo
plugins/
  <mod-name>/
    .claude-plugin/
      plugin.json         # mod manifest (name, version, description)
    skills/<skill>/SKILL.md   # optional
    agents/<agent>.md         # optional
    commands/<cmd>.md         # optional
    hooks/hooks.json          # optional
    .mcp.json                 # optional
    evals/                    # optional, for `claude plugin eval`
    README.md
```

## Install

```sh
claude plugin marketplace add /home/onaman/dev/claude_mods   # or <github-user>/<repo> once pushed
claude plugin install <mod-name>@claude-mods
```

## Develop

```sh
claude --plugin-dir plugins/<mod-name>          # load a mod for one session without installing
claude plugin validate .                        # validate the marketplace
claude plugin validate plugins/<mod-name>       # validate one mod
claude plugin eval plugins/<mod-name>           # run a mod's evals
claude plugin tag plugins/<mod-name>            # tag a release (<name>--v<version>)
```

## Adding a mod

1. Create `plugins/<new-mod>/.claude-plugin/plugin.json`.
2. Add an entry to `.claude-plugin/marketplace.json` with `"source": "./plugins/<new-mod>"`.
3. Run `claude plugin validate .`.
