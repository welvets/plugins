# The welvet contract, for local work

The public reference for every field and hook is
[the welvet package](https://welvets.com/help/welvet-package.md). This page
holds what matters most while building on your own computer.

## Source and ready output

An author project owns source code, dependencies, tests, compiling, bundling
and assembly. The Queen runs a ready folder. It never restores dependencies or
starts an author build.

A ready folder has `welvet.json` at its root, is named after the manifest's
`id`, and holds every file its hooks need at run time. Hook commands name
programs the Queen starts directly, not shell snippets. Don't use `npm`, `npx`,
`tsx`, `tsc`, `go run`, `cargo`, restore, build or install commands as hooks.

## Manifest essentials

Keep these fields valid and in step with source constants and fixtures:

- `manifestVersion: 2`;
- a lowercase hyphenated `id`, equal to the ready folder's name;
- a strict SemVer `version` without a leading `v`;
- a one-line `description`;
- `summary.when`, `summary.does`, and optional `summary.runsWith`;
- exactly `runtime.match`, `runtime.run` and `runtime.final`;
- a non-null `configSchema`, possibly `{}`;
- a non-null `requires`, possibly `{}`;
- optional `requiresProviders`, holding only providers actually used;
- `githubAccess`, exactly when the package can require GitHub (see
  [GitHub access](#github-access)).

Other optional fields are `events` (the `custom.<name>` and `enriched.<name>`
event types the package takes; see [Enrichers](enrichers.md)),
`requiresProvidersByConfig`, `managedCapabilitiesByConfig`, `skill`, and an
HTTPS `helpUrl`. The public reference defines every field in
[welvet.json](https://welvets.com/help/welvet-package.md#welvetjson), the
event list in [Events](https://welvets.com/help/welvet-package.md#events) and
[custom events](https://welvets.com/help/what-welvets-does.md#custom-events),
and settings in [Configuration](https://welvets.com/help/welvet-package.md#configuration)
and [Bindings](https://welvets.com/help/welvet-package.md#bindings).

Don't raise the version for every local edit. The Queen offers an attached
working copy as version `working`, with its content revision.

## GitHub access

`githubAccess` declares the GitHub App permissions and webhook events the
package's GitHub agent needs. A package can require GitHub when `github` is in
`requiresProviders`, when `github` is in an option of
`requiresProvidersByConfig`, or when a setting is bound to a
`welvets.github.*` binding. A package that can require GitHub must declare
`githubAccess`, and a package that never requires GitHub must not.

Registering checks both directions. Welvets refuses a package that can require
GitHub without `githubAccess` (`github-access-undeclared`) and one that
declares it without using GitHub (`github-access-unused`). A working copy is
not checked, so one without `githubAccess` still runs locally and is refused
only when it is registered. Declare it while building, not at release time.

~~~json
"githubAccess": {
  "permissions": {
    "checks": "read",
    "contents": "write",
    "workflows": { "access": "write", "optional": true }
  },
  "events": ["check_run"],
  "reasons": {
    "checks": "reads check runs on the pull request",
    "contents": "pushes branches",
    "workflows": "only when a change touches .github/workflows"
  }
}
~~~

`permissions` is required and not empty. Each value is `read` or `write` as
GitHub offers it for that permission; a permission used only in some
repositories is `{"access": <level>, "optional": true}`. `events` is optional
and lists the GitHub webhook events the package's `match` hook handles, each
covered by a permission declared as required. `reasons` is optional: one short
plain line per permission, shown in the Welvets app. The public
[GitHub access](https://welvets.com/help/welvet-package.md#github-access)
section lists the permission names, the levels and which permission each
event needs.

A run's GitHub token carries only the declared permissions, for the
activation's repositories, capped at what the app's installation accepted,
and the run isn't told which it got. The app is the bound GitHub agent's, or
without one Welvets' own. A change reaches runs in a new version moved onto
the activation, or as soon as the Queen reads a working copy's folder again.
[Access a run gets](https://welvets.com/help/what-welvets-does.md#access-a-run-gets)
describes it in full. Setting up an agent:
[GitHub agent before the first run](habitat-mcp.md#github-agent-before-the-first-run).

A welvet that starts a coding agent from GitHub pull-request activity decides
in `run`, before any write, who may start it. Refuse public repositories
unless the owner lists them in a setting, and always refuse forks and authors
without write access to the repository. A refusal ends as `noWork`, printed
as [Configuration](#configuration) shows for Linear writes.

A welvet that hands its agent pull-request comments or reviews keeps only
those from the author, its trusted Apps and people with write access, and
offers the agent no way to read the rest.

## Hook protocol

Each hook gets JSON context on stdin. Diagnostic logs go to stderr. The last
non-empty stdout line is the machine result.

| Hook | Contract |
| --- | --- |
| `match` | Pure and deterministic, with no network. Prints `{"matched":boolean}` and an optional `ownershipKey`. |
| `run` | Does the provider work using only the credentials it is given. Prints an outcome when it has one, and exits non-zero for a handled failure. |
| `final` | Takes the run's outcome, does bounded cleanup, and prints `{"acknowledged":true}`. |

Model only the event fields the welvet reads, and keep unknown fields.
`event.welvets` is reserved for the Queen.

## Provider credentials and fakes

Declare each required provider in `requiresProviders`. A run's credentials
are in `event.welvets.tokens` under `<provider>:<organizationId>`. Use the
exact organization of the event, refuse ambiguity, and never log a token.

Use a loopback fake or an injected transport for author scenarios and tests.
A fake checks enough of each request to prove the intended provider action.
Don't rely on a command-line tool's or browser's own sign-in.

## Schedule ticks

Welvets sends a schedule tick every 10 minutes, at UTC windows starting at
:00, :10, :20 and so on, to each Habitat with at least one activation turned
on. Every welvet in that Habitat is offered the tick, and its own `match`
decides whether to act on it.

- **Match the tick** on `event.welvets.kind`
  `{"provider":"welvets","entity":"schedule","action":"tick"}`. The run's event
  body is `{"schedule":{"habitatId":...,"window":"2026-11-04T12:00:00Z","interval":"10m0s"}}`;
  `event.schedule.window` is the window's start as an RFC 3339 UTC time.
- **Run less often** by comparing `event.schedule.window`, not the wall clock.
  To run hourly, match only windows whose minute is `00`; to run daily, also
  check the hour. Put the window in the `ownershipKey`, so each window runs at
  most once.
- **The first tick comes at the next 10-minute mark.** No tick comes when a
  package is registered or an activation is turned on. A missed window is
  skipped, never replayed, and a tick never cancels running work.
- **Declare the providers you need.** A tick carries no provider access by
  itself, and a welvet that declares no providers gets no credentials for any
  event. Name only what the welvet uses, for example
  `"requiresProviders": ["github"]`; a GitHub token also needs the
  activation's `welvets.github.repositories`.
- **Find tick runs** by passing `system: true` to `welvets:list_runs` and
  `welvets:list_events`. Tick runs are system runs, hidden in Activity and in those
  lists by default.
- **One interval for everyone.** There is no cron syntax, no schedule per
  welvet or activation, and nothing finer than 10 minutes.

[The schedule tick](https://welvets.com/help/what-welvets-does.md#the-schedule-tick)
is the public reference. An hourly `match` in `index.mjs`, without providers:

~~~js
import { readFileSync } from "node:fs";

const { event } = JSON.parse(readFileSync(0, "utf8"));
const kind = event?.welvets?.kind ?? {};
const window = event?.schedule?.window ?? "";
const tick = kind.provider === "welvets" && kind.entity === "schedule" && kind.action === "tick";
const onTheHour = window.slice(14, 16) === "00";
console.log(JSON.stringify(tick && onTheHour
  ? { matched: true, ownershipKey: `hourly-${window}` }
  : { matched: false }));
~~~

Test both sides with fixtures: a tick whose window is `12:00:00Z` matches with
`ownershipKey` `hourly-2026-11-04T12:00:00Z`, and a `12:10:00Z` window doesn't.

## Configuration

Settings support the scalar types `string`, `boolean`, `number` and
`integer`. The one collection is an ordered string array with exactly
`items: {"type":"string"}`, an optional non-negative `minItems` and an
optional `uniqueItems`.

Settings layers replace an array as a whole and keep its order. Don't add
comma-separated, space-separated, JSON-string, numbered-field or
read-both-ways fallbacks. A setting bound to a provider can't declare a
default in the manifest.

When a pure `match` needs a provider resource's stable identity that the raw
webhook lacks, read the trusted value, which is never secret, from
`context.eventBindings["<binding>"]` and compare it exactly with the resolved
setting. Treat a missing or malformed event binding as no match. Linear team
and project are not event bindings: a Linear welvet reads its team from the
payload (below). A `welvets.github.agent` or `welvets.github.maintenance-agent`
value is an object, `{agentId, appSlug}`: compare its `agentId` exactly with
the setting, then use its `appSlug`. Fail closed when it is missing.

For a Linear welvet, decide in `match` from the event alone, with no provider
call and nothing read from `eventBindings`: compare the payload's team
(`agentSession.issue.teamId`, `notification.issue.teamId` or an `Issue`
event's `data.teamId`) with the one required setting bound to
`welvets.linear.team`. A missing or different team is no match. Ask for no
project by default. If the person wants a project rule, add an optional list
bound to `welvets.linear.projects` that is never required, where an empty list
means no filter, and decide in `match` from the project the event carries: an
`Issue` event's `data.projectId`, or the `enriched.linear-issue-project`
delegation event listed in `events` (see
[enrichers](enrichers.md#worked-sketch-the-linear-tickets-project)). Don't
declare `linearScopeVersion`: it is retired.

In `run`, before every Linear write, read the live issue again with the
welvet's own `linear:<organizationId>` credential. Write only when it is still
the welvet's: same id and team, and for a delegated ticket still delegated to
the welvet's agent. When it has left the team, is gone or was delegated to
someone else, write nothing, not even an error comment, and end with
`{"ok": true, "noWork": true, "outcome": "..."}` on exit 0. Welvets shows it as
"no work here" and doesn't bill it. A failed read proves nothing: fail that
write visibly instead.

To test the live read locally without a real Linear, let the run hook take its
endpoint from an environment variable that accepts only a loopback `http` URL
with a port, such as `MY_WELVET_LINEAR_URL`, serve a fake Linear there, and run
`<queen> author test ... --env <NAME>` with a scenario whose `tokens` holds
`linear:<organizationId>`.

For the GitHub repositories a run may act on, use:

~~~json
{
  "type": "array",
  "items": { "type": "string" },
  "minItems": 1,
  "uniqueItems": true,
  "binding": "welvets.github.repositories",
  "description": "repositories"
}
~~~

Read the final value from `context.config` as the given ordered array.

## Git commit identity

For a welvet that makes local commits, the program that starts the coding
agent sets both the author and the committer identity first. Declare editable
`gitAuthorName` and `gitAuthorEmail` string settings with sensible defaults
for the package, check their final values, and pass all four of
`GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` and
`GIT_COMMITTER_EMAIL` in the child's own environment. Declaring the settings
alone doesn't configure Git. Leave the person's own Git settings alone, and
don't let an inherited identity override the chosen values. Welvets that only
read, and greeting examples, don't need this.

Prove a real commit on the first try with the defaults and with custom values,
check both identities, test invalid input and going back to the defaults, and
check the child's actual environment. Keep ordinary development tests local;
live provider writes and package releases stay under the permission and scope
rules in `SKILL.md`.
