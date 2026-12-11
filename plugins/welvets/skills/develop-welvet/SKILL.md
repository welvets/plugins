---
name: develop-welvet
description: Develops a welvet's code on the person's own computer through a short local feedback loop. Proposes a first welvet that needs no connected tool when the person has none, scaffolds a new TypeScript welvet, edits or debugs an existing one, changes welvet.json or the match, run and final hooks, including how often a welvet runs and which events, teams or projects start it, runs focused tests and Queen author scenarios, attaches a working copy, and, only with the person's say-so, tries it in a Habitat through the Welvets MCP tools. Use when someone asks to create, write, build, edit, fix, debug, test, run or try a welvet locally, including "create my first welvet", "get started with Welvets", or writing an enricher or a welvet that listens for an enriched event. Not for packaging, publishing, registering, releasing or rolling out versions.
---

# Develop a welvet

This skill and its references carry what you need to build a welvet. Links to
welvets.com in them are for the person, who can read more there: how a welvet
works is at https://welvets.com/help/the-model.md.

Produce the requested behaviour locally with the smallest trustworthy
validation loop. Stop when that behaviour is demonstrated. Don't turn
development into a release.

In the commands below, `<queen>` stands for the full path of the Queen
program. Its installer doesn't add it to `PATH`: it prints the path after
`installed`. When `WELVETS_QUEEN_BIN` is set, it holds that path.

## Core rules

- Keep existing work, and follow every applicable `AGENTS.md` before editing.
- Reuse the project's build, test, scaffold and watch commands. Don't create a
  second local toolchain.
- Keep source and ready output apart. The Queen runs the ready folder, never
  TypeScript, build tools or an author workspace.
- Install or restore dependencies only when they are missing, the lockfile
  changed, or the person asked for a clean check.
- For a welvet that runs on a timer, match the 10-minute schedule tick
  `{"provider":"welvets","entity":"schedule","action":"tick"}`, compare
  `event.schedule.window` to run less often, and declare `requiresProviders`,
  since a tick carries no credentials by itself. Read
  [Schedule ticks](references/welvet-contract.md#schedule-ticks) first.
- Write an enricher only when `match` needs data the event lacks; otherwise
  fetch it in `run`. An enricher only reads. Read
  [references/enrichers.md](references/enrichers.md) first.
- A Linear delegation event carries the ticket's team but not its project. To
  start only for tickets in one project, listen for
  `enriched.linear-issue-project`, which Welvets' own Linear project enricher
  publishes once a workspace owner switches it on, instead of writing an
  enricher, as
  [the worked sketch](references/enrichers.md#worked-sketch-the-linear-tickets-project)
  shows.
- A run's GitHub token carries only the permissions `githubAccess` declares,
  for the activation's repositories:
  [Access a run gets](https://welvets.com/help/what-welvets-does.md#access-a-run-gets).
- A welvet that writes in GitHub (comments, reacts, reviews, labels, pushes or
  opens pull requests) needs a GitHub agent bound to its activation; one that
  only reads or decides needs none. Check and set it up before the first
  Habitat try, as
  [GitHub agent before the first run](references/habitat-mcp.md#github-agent-before-the-first-run)
  describes.
- Use loopback fakes and made-up credentials by default. Never cause a real
  provider side effect unless the person explicitly allows it.
- Use one-shot commands for checks that must finish. Treat watch commands as
  long-running sessions, not commands that should exit. Start one watcher,
  wait only for its ready or result output, and never block waiting for it to
  end.
- Don't package, publish, register, sign, upload, raise a release version,
  create an immutable package, or run a clean-machine release check.

## Load only the detail needed

- Read [references/welvet-contract.md](references/welvet-contract.md) before
  changing `welvet.json`, a hook, a provider integration, settings or the
  ready output.
- Read [references/local-loop.md](references/local-loop.md) before scaffolding
  or running local checks.
- Read [references/habitat-mcp.md](references/habitat-mcp.md) only when the
  person has allowed a Habitat try, or asks how it works.
- Read [references/first-welvet.md](references/first-welvet.md) when the
  person has no welvet yet or asks to get started.
- Read [references/enrichers.md](references/enrichers.md) before writing an
  enricher, or before a welvet listens for an `enriched.<name>` event.

## 1. Orient without broad work

1. Look at the repository's instructions, the working-tree state,
   `welvet.json`, author scripts, tests, fixtures and how the ready output is
   built today.
2. Find the exact behaviour asked for and the smallest set of files and tests
   that proves it. Don't inspect or test unrelated welvets.
3. When the person has no welvet yet or asks to get started, offer the starter
   in [references/first-welvet.md](references/first-welvet.md) and, if they
   accept, follow its flow. It is plain JavaScript on purpose, and it still
   stops at the Habitat gate in section 4.
4. For any other new welvet, use the language the person asked for or the one
   the workspace already uses. When neither applies, use TypeScript.
5. Find scaffolding in the current environment: local project docs, package
   scripts, program help and installed skill files. Use a scaffold only after
   checking that its command and input paths exist. Prefer its
   machine-readable output when it has one.
6. When there is no scaffold, create the smallest author project that meets
   the welvet contract, in the folder the person chose and with the toolchain
   already there. Never assume an organization, repository, checkout location,
   branch, remote URL or fixed folder layout. Never fetch or clone a project
   just to get a template.
7. Never overwrite or merge into an existing folder when creating a new
   welvet.
8. Before a lifecycle loop, confirm that the Queen program runs
   (`<queen> --version`). Don't make the MCP connection a requirement for
   isolated author tests.

## 2. Build a thin working slice

Keep the trigger, `match`, `run`, `final`, settings, provider fake and scenario
in step. Build only enough to show the requested behaviour, then check it
before broadening it.

For repeated edits, choose one loop:

| Need | Loop |
| --- | --- |
| Prove hook behaviour safely | A targeted unit test, then one Queen author scenario |
| Iterate over several saves | Start the project's author-test watcher once |
| Give the Queen the current output | Build and attach one working copy |
| See behaviour in a Habitat | Cross the Habitat gate first |

Don't run the author-test watcher and the attachment watcher together by
default: both build the same thing. Switch loops when the purpose changes.

## 3. Check locally

Use the shortest ladder that applies:

1. Run the focused test for the changed logic.
2. Build the ready folder and run one representative scenario through
   `<queen> author test`.
3. Run the project's full local author checks once, only when the behaviour
   is stable, the change touches shared build or contract code, or the person
   asks for a full local check.
4. Never run whole-platform tests, unrelated welvets' suites, package tests or
   release checks for an ordinary welvet edit.

Know how each command signals that it is done before running it. If a one-shot
command doesn't exit after giving its result, or a watcher doesn't reach its
first result and watching state, look at its output and process state instead
of waiting on a timer. Report the evidence and what you did about it, not a
general progress message.

## 4. Gate Habitat testing

Isolated local checks are where this skill stops by default. Trying a working
copy in a Habitat changes shared state in the person's workspace and can
expose the welvet to real events.

Go ahead without asking again only when the person has already said
explicitly that you may try or test this welvet in a Habitat. That is enough
for the step, but it doesn't allow guessing an unclear target, replacing an
existing activation, moving provider resources or deleting anything.

Without that permission, stop after the local checks and ask:

> The local scenario passes. Should I try the working copy in a Habitat? If
> so, name the test Habitat to use, or allow me to create a separate one.

With permission, use the Welvets MCP tools to find, activate and watch, as
the Habitat reference describes. Ask only if the target or a change remains
unclear.

## 5. Finish

Report:

- the behaviour built;
- the focused tests and Queen scenarios actually run;
- their results, and any command that didn't behave as expected;
- whether a working copy was attached;
- whether Habitat testing was skipped, asked about or done;
- any activation or Habitat left in place on purpose.

Don't suggest publishing as the next step. Mention it only if the person asks
about releasing or publishing.
