# Welvets plugins

The Welvets plugin for Claude Code, Codex, Claude and ChatGPT. Welvets runs
the routines your AI builds, on your own computer or a server you choose.

- [`plugins/welvets`](plugins/welvets) is the plugin for Claude. Its
  [README](plugins/welvets/README.md) says what it does, what it runs and what
  data it sends.
- [`openai`](openai) holds ChatGPT's manifest, server settings and icons. Each
  release builds ChatGPT's package from them and the shared skills, README and
  licence.

## Install

In Claude Code:

```
/plugin marketplace add welvets/plugins
/plugin install welvets@welvets
```

Then run `/mcp`, choose `welvets` and sign in with your Welvets account.

In Codex:

```
codex plugin marketplace add welvets/plugins
codex plugin add welvets@welvets
```

In Codex this adds the skills. Add the Welvets server once yourself, then sign
in in your browser. This gives your AI access to read your workspace:

```
codex mcp add welvets --url https://mcp.welvets.com/mcp --oauth-client-id welvets-codex
codex mcp login welvets --scopes read
```

For access to change things too, add `scopes = ["manage"]` under
`[mcp_servers.welvets]` in `~/.codex/config.toml`, then run:

```
codex mcp login welvets --scopes manage
```

## Evaluations

[`evals`](evals) holds test cases for the skills, in the format
`claude plugin eval` runs. They sit outside the plugin folder, so they don't
ship with the plugin. Each case talks to stand-ins for the Welvets tools under
[`evals/mocks`](evals/mocks), never to a real workspace.

Run them with Claude Code from the repo root. Each case also runs without the
plugin, so the report shows what the plugin adds. Results go to
`evals/results/`.

```
bash .github/scripts/eval.sh --model haiku
```

## Help

- Documentation: https://welvets.com/help
- Questions and help: our Discord community, https://discord.gg/YQySmNrT2T
- Security reports: contact@welvets.com

Each release is a tag, `v<version>`, and its notes are in the
[changelog](CHANGELOG.md).

## Licence

[MIT](LICENSE)
