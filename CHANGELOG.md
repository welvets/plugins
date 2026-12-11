# Changelog

## 1.2.0

- The Claude plugin folder holds only Claude's files: its manifest, server
  settings, skills, README and licence. It has no icon.
- The ChatGPT package is built from its own folder, `openai/`, with its own
  manifest, server settings and icons, plus the shared skills, README and
  licence.
- The skills carry the guidance they need. They no longer ask the AI to read a
  web page for how to behave, run commands that change your AI tool's
  settings, or explain API tokens. To sign in again, use `/mcp` in Claude
  Code, or the plugin's Welvets entry under Connectors on claude.ai and in
  Cowork.
- The skills name each Welvets tool in full, as `welvets:<tool>`, and no longer
  copy the tool list.
- Codex's steps to add the Welvets server by hand are in this repo's README,
  with the server name `welvets`.
- Test cases for the skills run with `claude plugin eval`, outside the plugin
  folder.
- New listing words and starter prompts. The support link is the Discord
  community.

## 1.1.5

- The opening lines of both skills link to Welvets' public guides instead of
  asking the AI to read them first.

## 1.1.4

- The plugin icon moved to `.claude-plugin/icon.png`, and the ChatGPT manifest
  points at the same file.

## 1.1.3

- The ChatGPT server settings now live outside the plugin folder, and the
  release adds them to the ChatGPT package.

## 1.1.2

- The Claude and ChatGPT descriptions say that signing in lets your AI read and change your workspace.

## 1.1.1

- The ChatGPT server settings now name the sign-in and token addresses.

## 1.1.0

- New listing words for Claude and ChatGPT, and review cases that work in a new Welvets account.

## 1.0.0

- The Welvets plugin for Claude Code and Codex, and its listings for Claude
  and ChatGPT. It connects your AI to `https://mcp.welvets.com/mcp`, and you
  sign in in your browser.
- `operate-welvet`: see what your welvets did and why a run failed, check
  Queens, events and failed deliveries, and set up and change welvets in your
  Habitats, with a staged rollout of new versions.
- `develop-welvet`: write a welvet, test it on your computer with your Queen,
  and try it in a Habitat when you say so.
