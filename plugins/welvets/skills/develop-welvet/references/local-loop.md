# Local feedback loop

## Contents

- Expected signals
- Find or create the author project
- A repeatable behaviour cycle
- Focused tests
- Attach a working copy

`<queen>` is the Queen program's full path, as `SKILL.md` explains. A new
install puts it here, where `<name>` is the Queen's name, or `default` for a
Queen installed without one:

| System | Program |
| --- | --- |
| Windows | `"$env:SystemDrive\welvets-queen\<name>\b\welvets-queen.exe"` in PowerShell, usually `C:\welvets-queen\<name>\b\welvets-queen.exe` |
| macOS | `"$HOME/Library/Application Support/WQ/<name>/b/welvets-queen"`, in quotes because it has a space |
| Linux | `~/.local/share/wq/<name>/b/welvets-queen`, or `$XDG_DATA_HOME/wq/<name>/b/welvets-queen` when `XDG_DATA_HOME` is set |

In PowerShell, put `&` before a path in quotes to run it. The person can read
every Queen command at https://welvets.com/help/tools.md.

## Expected signals

Choose commands by the evidence they give, not by a fixed amount of time:

| Operation | Expected evidence | How to handle it |
| --- | --- | --- |
| Locked dependency install | The package manager exits successfully | Run only when dependencies are missing, the lockfile changed, or a clean check was asked for |
| Focused test | The changed behaviour clearly passes or fails, and the process exits | Prefer one test file or name pattern |
| One-shot author cycle | The ready output is built, the Queen returns the lifecycle outcome, and the process exits | Use for checks that must finish |
| Author watcher | One lifecycle result appears, followed by a watching state | Keep the session alive and look at it only after relevant saves |
| One-shot attachment | The Queen confirms the working copy and revision, then the command exits | Use when one snapshot is enough |
| Attachment watcher | The first working copy appears, followed by a watching state | Keep it only while you iterate in a Habitat |
| Full author checks | Every local check the project owns finishes, and the process exits | Run once after the focused behaviour is stable, and only when it is worth it |

Before running an unfamiliar project command, read its script or help output
to learn whether it exits and what success looks like. If it doesn't behave
that way, look at the process state, its child output and what it needs.
Don't keep waiting just because a command is still running, and don't stop a
healthy watcher just because it keeps running.

## Find or create the author project

For an existing welvet, take every command and path from its workspace,
manifest, package metadata and local docs.

For a new welvet:

1. Use a scaffold that the current project, an installed tool or a skill file
   offers, only after checking that it exists.
2. Prefer a scaffold's structured output over parsing prose or guessing
   folders.
3. If there is no scaffold, create a minimal project in the requested place
   with `welvet.json` at its root, source for all three hooks, focused tests,
   a scenario, any provider fake the behaviour needs, and a build that writes
   a ready folder.
4. Use the person's chosen language and package manager. If neither is
   settled, use TypeScript and the package manager available there.
5. Name the ready folder after the manifest's `id`. Don't depend on a
   repository owner, repository name, checkout root, branch or network URL.

Run the project's locked dependency install only when it is actually needed.
Don't repeat it after ordinary source or fixture edits.

## A repeatable behaviour cycle

When the project offers a one-shot author command, prefer its structured
output. It should build the ready folder, start the project's loopback
provider fake, and send the scenario through the Queen's real `match`, `run`
and `final` lifecycle.

When there is no such wrapper, run the author's own narrow build, find the
finished ready folder, and call the Queen directly:

~~~sh
<queen> author test --dir <absolute-ready-folder> --scenario <absolute-scenario.json> --json
~~~

For several edits, start the project's author watcher once.

A watcher is healthy after its first result and watching message. Keep its
session alive, look at it after saves, and stop it when the edit loop ends.
Never wait for it to exit by itself.

Pass local values by environment variable name with repeated `--env NAME`.
Never put a credential value on the command line. A scenario must not contain
`event.welvets`, because the Queen creates it.

## Focused tests

Read the project's scripts and test runner, then pick the smallest command
that covers the changed behaviour. Prefer one test file or name pattern.
Don't default to `npm test`, `go test ./...` or another whole-project command
when a narrower one exists.

Run the project's full local author checks only after the behaviour is stable
and a full check is worth it. Confirm the command exists instead of assuming a
script name.

Don't run packaging, archive, clean-machine, container, signature,
registration or publishing checks in this skill.

## Attach a working copy

Use a build-and-attach command the project offers only after reading what it
does. Prefer its one-shot mode for one snapshot, and its watch mode only for
repeated edits you try in a Habitat.

When there is no wrapper, build the ready folder and attach it directly:

~~~sh
<queen> local attach --dir <absolute-ready-folder> --json
~~~

Attaching needs a Queen installed on this computer with the regular install,
not a Queen in Docker, which sees only its own storage and not the ready
folder. For a named Queen, add `--instance <queen name>`, for example
`<queen> --instance <queen name> local attach --dir <absolute-ready-folder> --json`;
`<queen> setup list` shows each Queen on this computer by its `instance`.
"Queen service is not running for state directory …" means no running Queen
uses that storage folder: check `--instance`, and that the person isn't
running the Queen in Docker.

A healthy attachment watcher rebuilds and updates the Queen's working copy
after valid saves. An invalid build leaves the last valid copy in use. Don't
run it beside the author-test watcher unless both kinds of feedback are
needed and the double build is worth it.

When the Welvets MCP tools are connected, call `welvets:list_library` after attaching
and confirm the expected `working` row and revision. This read doesn't permit
activating it in a Habitat.

A working copy needs no new version number. Don't create a local version
unless the person explicitly asks for a fixed local version.
