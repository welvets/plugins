# Enrichers

An enricher is the second kind of package. It fills in an event that a
provider sends thin: its `match` picks the events it can help with, its
`enrich` reads what is missing with the workspace's connection for the
organization the event came from, and Welvets publishes one fuller
`enriched.<name>` event that welvets listen for. No event waits for an
enricher: the original event still reaches every welvet as before.

An enricher runs only as a registered version that a workspace owner switches
on with `set_enricher`; neither `<queen> author test` nor a working copy runs
one. A GitHub connection can't serve an enricher, so one that reads GitHub
fails `provider-incomplete`.

The public reference is
[Enrichers](https://welvets.com/help/what-welvets-does.md#enrichers). This page
says when and how to use one. For every field rule, limit and member name,
follow these sections rather than memory:

- [The enricher package](https://welvets.com/help/what-welvets-does.md#the-enricher-package):
  `packageType`, `produces`, the two hooks, and the fields required or
  refused.
- [How it runs](https://welvets.com/help/what-welvets-does.md#how-it-runs):
  what `match` and `enrich` get and print, the time limit (5 seconds each),
  the size cap on additions (16,384 bytes) and how each result counts.
- [The enriched event](https://welvets.com/help/what-welvets-does.md#the-enriched-event):
  the `welvets` members an enriched event carries, and the level limit.
- [When it fails](https://welvets.com/help/what-welvets-does.md#when-it-fails):
  what happens to an enrichment that fails, and how it is tried again.

## When to write one

Write an enricher only when a welvet's `match` needs data the event lacks.
`match` decides from the event alone, with no credentials and no network call,
so it can't look anything up. When only `run` needs the extra data, fetch it
in `run` with the welvet's own credentials instead; that needs no enricher.

For example, a welvet that should start only for tickets in one Linear project
can't decide that from a delegation event, which carries the ticket's team but
not its project. That is a job for an enricher. A welvet that only mentions
the project in a comment reads it in `run`.

## How to write one

- **A narrow `match`.** Say yes only to the events you can actually help
  with, decided from the event alone. An enricher's `match` gets no
  credentials and makes no call, like a welvet's.
- **One focused read.** `enrich` makes one read from the provider and returns.
  Its one token is the workspace's connection of its provider for the
  organization the event came from, so a workspace with two Linear workspaces
  enriches each one's events with its own. Match only events of the provider
  you read: a `custom.*` event names no organization of it, so `enrich` gets no
  token. It has no work folder, no coding agent and a short time limit.
- **A small result.** Return only the few fields a welvet's `match` needs,
  well under the size cap.
- **Nothing when there is nothing to add.** When the read finds nothing
  useful, return no additions, and no enriched event is published.
- **It only reads.** An enricher never creates, changes, comments on or
  deletes anything in the provider, and it declares only read access.

## How to name its event

Name the event after what it describes, not after who uses it:
`enriched.linear-issue-project` (the ticket's project), not
`enriched.planner-input`. Any welvet that needs the same data can then use it.
A change that breaks its fields, such as removing or renaming one or changing
what it means, gets a new name.

## How a welvet uses it

1. List the enriched type in the welvet's `events`, for example
   `"events": ["enriched.linear-issue-project"]` (see
   [Events](https://welvets.com/help/welvet-package.md#events)). A welvet that
   doesn't list it is never offered it.
2. In `match`, check `event.welvets.kind` first: its `provider` is `enriched`
   and its `entity` is the event's name.
3. Then read the provider's fields at the top level of the event, exactly as
   in the raw event, and the additions inside `welvets`, under the event's
   name, which is not always the enricher's package id.
   [The enriched event](https://welvets.com/help/what-welvets-does.md#the-enriched-event)
   names every member.

`match` still decides from the event alone, and the usual ownership applies:
the first match wins and the welvet runs once for its ownership key.

## Listening to both events

A welvet may listen to both a raw provider event and its enriched event. It is
then offered two events for one real-world thing: the raw one first and the
enriched one a moment later. It can run twice for the same ticket unless its
`match` handles that. The simplest fix is to match only the enriched event;
otherwise give both matches the same `ownershipKey`, built from something both
events carry, such as the Linear agent session id.

## Levels and limits

- Every event has a level: `0` for an event from outside, and one more than
  its source for an enriched event, so one enricher can build on another's
  enriched event.
- The workspace's level limit is 3 by default, and an owner can set it from 1
  to 10 with `set_enrichment_level_limit`. An enriched event above the limit
  is refused.
- An enricher is never offered an event it had a hand in: its own output, or
  anything built on it.
- `enrich` has a time limit and its additions a size cap, as above.
- An enricher is switched on once per workspace and takes no settings and no
  connection of its own.

## When it fails

When `enrich` fails or runs out of time, nothing is published. The failure
shows on the original event in Activity and in `list_failures` with
`kind: "enrichment"`, and welvets waiting for the enriched event don't run for
it. Welvets that listen to the raw event still get it.

The same happens, and `enrich` never runs, when the workspace has no
connection of the enricher's provider for the organization the event came
from. Once that organization is connected, someone with `manage` access can
try the failure again with `retry_failure`, within a day of the event.

## Worked sketch: the Linear ticket's project

A Linear delegation event carries the ticket's team but not its project.
Welvets' own Linear project enricher adds the project. The sketch below shows
its shape and the shape of a welvet that starts only for tickets in one
project.

The enricher's manifest:

~~~json
{
  "manifestVersion": 2,
  "id": "linear-issue-project-enricher",
  "version": "0.1.0",
  "description": "Adds the Linear project of a delegated ticket to created Linear agent session events, with one read and no writes.",
  "summary": {
    "when": "A Linear ticket is delegated to an agent",
    "does": "Adds the ticket's project, or that it has none, to the event"
  },
  "packageType": "enricher",
  "produces": "enriched.linear-issue-project",
  "requiresProviders": ["linear"],
  "requires": {
    "node": ">=24"
  },
  "runtime": {
    "match": "node index.mjs match",
    "enrich": "node index.mjs enrich"
  },
  "configSchema": {}
}
~~~

Its `match` says yes to a created Linear agent session that names a ticket
and is not a mention, from the event alone:

~~~js
const kind = event?.welvets?.kind ?? {};
const session = event?.agentSession ?? {};
const issueId = session.issue?.id ?? session.issueId;
const matched = kind.provider === "linear" && kind.entity === "AgentSessionEvent"
  && kind.action === "created" && event.action === "created"
  && typeof issueId === "string" && session.sourceMetadata?.type !== "comment";
console.log(JSON.stringify({ matched }));
~~~

Its `enrich` makes one read of that ticket's project with the event's
`linear:<organizationId>` token and writes nothing. It prints the project,
`{"project": null}` when the ticket has none, or no additions when Linear
finds no such ticket:

~~~js
const issue = await readIssueProject(token, issueId); // one read, no writes
const project = issue?.project ? { id: issue.project.id, name: issue.project.name } : null;
console.log(JSON.stringify({ additions: issue === null ? null : { project } }));
~~~

A welvet that should start only for one project lists the event:

~~~json
"events": ["enriched.linear-issue-project"]
~~~

and checks the kind first in `match`, then the team from the payload and the
project from the additions,
`event.welvets.enriched["linear-issue-project"].project`:

~~~js
const { event, config } = JSON.parse(readFileSync(0, "utf8"));
const kind = event?.welvets?.kind ?? {};
const enriched = kind.provider === "enriched" && kind.entity === "linear-issue-project";
const teamId = event?.agentSession?.issue?.teamId;
const project = event?.welvets?.enriched?.["linear-issue-project"]?.project;
const matched = enriched && teamId === config.teamId && project?.id === config.projectId;
console.log(JSON.stringify({ matched }));
~~~

A ticket without a project has `project: null`, so it doesn't match. Test
both sides with fixtures: a level 1 enriched event matches for its team and
project, and the raw level 0 event doesn't.

For an optional project filter, use a list bound to `welvets.linear.projects`
that is never required, where an empty list means no filter, and list
`enriched.linear-issue-project` in `events`. Also read `data.projectId` from
`Issue` events, and add the filter to the ownership key, so Habitats with
different filters never share a key.

A welvet that waits for the enriched event starts a few seconds later than
one that takes the raw event. Linear marks an agent session unresponsive when
its first activity comes more than 10 seconds after the session was created,
so a welvet that waits for an enriched Linear delegation sends its first
activity as soon as it starts.
