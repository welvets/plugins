# Welvets

Tell your AI what you want it to do and when to do it. It builds the routine for you. Welvets runs it on your own computer or a server you choose. Each routine is called a welvet.

This plugin connects Claude to your Welvets workspace and adds two skills:

- **operate-welvet** looks after your welvets. Ask why a run failed, whether the computer that runs them is online, or which welvets are switched on. It can also make changes for you: create a habitat, add a welvet, move a welvet to a newer version, or retry a delivery that failed.
- **develop-welvet** helps you write, test and try a welvet on your own computer.

## Connect

- On claude.ai and in Cowork: open the plugin's Welvets entry under Connectors and sign in with your Welvets account.
- In Claude Code: run `/mcp`, choose `welvets` and sign in with your Welvets account.

Allow the access the sign-in page asks for. You need a Welvets account and a computer running Welvets. Members, invites and payments stay in the Welvets web app.

## What it runs, sends and fetches

- **Sends:** the plugin connects to one server, `https://mcp.welvets.com/mcp`. Claude receives the workspace data it asks for, such as runs, their logs, events and settings. That data then goes to your AI tool's provider, under that provider's terms. Welvets records when Claude last used it. You can disconnect at any time, and access ends after 30 days without use.
- **Runs:** develop-welvet runs programs on your computer: Welvets' Queen program, which runs welvets, and your project's own build and test commands. It needs Claude Code, or Cowork, on that computer. operate-welvet runs nothing on your computer.
- **Fetches:** nothing else. Links to welvets.com in the skills are for you to read.

## Help

- Documentation: https://welvets.com/help
- Questions and help: our Discord community, https://discord.gg/YQySmNrT2T
- Security reports: contact@welvets.com
