# Welvets

Tell your AI what you want it to do and when to do it. It builds the routine for you. Welvets runs it on your own computer or a server you choose. Each routine is called a welvet.

This app lets you look after your welvets by asking your AI. Ask why a run failed, whether your computer is ready to run them, or which welvets are switched on. If you allow it, your AI can also make changes for you: create a habitat, add a welvet, move a welvet to a newer version, or retry a delivery that failed.

To use it, sign in with your Welvets account and choose whether your AI can only read your workspace or also change it. Then ask in your own words.

You need a Welvets account and a computer running Welvets. Members, invites and payments stay in the Welvets web app.

## What it adds

The plugin adds the Welvets MCP server, `https://mcp.welvets.com/mcp`, and two
skills:

- **operate-welvet**: tells you what your welvets did and why a run failed,
  checks that your Queen is online, and sets up, changes, pauses or removes
  welvets in your Habitats. It rolls out a new version one Habitat at a time.
- **develop-welvet**: helps you write a welvet, test it on your computer with
  your Queen, and try it in a Habitat once you say so.

## Install

In Claude Code:

```
/plugin marketplace add welvets/plugins
/plugin install welvets@welvets
```

In Codex:

```
codex plugin marketplace add welvets/plugins
codex plugin add welvets@welvets
```

In Codex this adds the skills. Add the Welvets server once yourself, then sign
in. Use `read` instead of `manage` if your AI should only read your workspace.

```
codex mcp add welvets --url https://mcp.welvets.com/mcp --oauth-client-id welvets-codex
codex mcp login welvets --scopes manage
```

The first time your AI uses Welvets, you sign in to Welvets in your browser.
No password or token goes through the chat. You need a Welvets account;
[set up Welvets](https://welvets.com/help/set-up.md) says how to get one.

## What it sends

Your AI receives the workspace data it asks for, such as runs, their logs, events and settings. That data then goes to your AI tool's provider, under that provider's terms. Welvets records when your AI last used it. You can disconnect it at any time, and its access ends after 30 days without use.

## Help

- [Welvets for AI agents](https://welvets.com/help/agents.md): the guide your
  AI reads to answer questions about Welvets.
- [Help pages](https://welvets.com/help).
- Account, billing and privacy questions: contact@welvets.com.

## Licence

[MIT](LICENSE)
