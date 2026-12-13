# claude-mods

A Claude Code plugin marketplace. Each mod is a self-contained plugin under `plugins/`;
`template/` is the starting point for new ones.

## Mods

| Mod | What it does |
|---|---|
| [typing-drill](plugins/typing-drill) | While Claude implements a feature, it queues the most instructive snippets of the new code as typing exercises you type in a pane. |
| [agent-todo](https://github.com/omarnaman/agentTODO) | Shared todo lists for agents and people: MCP tools, planning skills, and a live list panel beside the chat. Lives in its own repository (`plugin/`), and needs the Agent Todo service running on your network. |

## Layout

```
.claude-plugin/
  marketplace.json        # lists every mod in this repo
template/                 # placeholder mod to copy for new mods (not listed)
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

Copy `template/` to `plugins/<new-mod>` and follow [template/README.md](template/README.md).
