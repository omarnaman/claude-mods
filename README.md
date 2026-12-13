# claude-mods

A Claude Code plugin marketplace. Each mod is a self-contained plugin under `plugins/`;
`template/` is the starting point for new ones.

## Mods

| Mod | What it does |
|---|---|
| [typing-drill](plugins/typing-drill) | While Claude implements a feature, it queues the most instructive snippets of the new code as typing exercises you type in a pane. |
| [agent-todo](plugins/agent-todo) | Shared todo lists for agents and people: MCP tools, planning skills, and a live list panel beside the chat. A git submodule of [agentTODO](https://github.com/omarnaman/agentTODO) (the plugin is its `plugin/` folder); needs the Agent Todo service running on your network. |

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

## Submodules

Some mods live in their own repositories and are included here as git submodules (e.g.
`plugins/agent-todo`). Clone with `git clone --recurse-submodules`, or run
`git submodule update --init` in an existing clone. To release a new version of such a mod,
bump the submodule to the new commit and push this repository:

```sh
git submodule update --remote plugins/agent-todo
git commit -am "Update agent-todo" && git push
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
