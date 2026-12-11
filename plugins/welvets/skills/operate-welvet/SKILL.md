---
name: operate-welvet
description: Operates a person's Welvets workspace through the Welvets MCP tools. Reports what their welvets did and why a run failed, checks Queens, events and failed deliveries, and sets up, changes, pauses, upgrades or removes welvets in Habitats with a staged rollout. Use when someone asks what their welvets did, why a run failed, whether their Queen is online, or asks to add, change, upgrade or remove a welvet, a Habitat, a setting or an agent.
---

# Operate Welvets

The MCP tools list and change things in the person's workspace, and this skill
explains how to use them. Welvets' public guide for AI agents,
https://welvets.com/help/agents.md, describes the product itself.

This skill covers connecting, the tools and when to use each, the `read` and
`manage` access levels, and three worked flows: what the welvets did, a staged
version rollout, and a Queen that is suspended or offline.

Words used below:

- A **welvet** is one habit: a small program that wakes on an event, does its
  job and reports back.
- A **Habitat** is a group of welvets turned on together, with its own default
  settings.
- An **activation** is one exact version of a welvet placed in one Habitat,
  with its own settings and its runtime source.
- A **run** is one welvet working on one event. A **task** is the work a Queen
  does for a run.
- A **Queen** is the Welvets program on the person's own computer that runs
  the welvets.

## 1. Connect

The Welvets MCP server is `https://mcp.welvets.com/mcp`. Installing this
plugin adds it, and the person finishes the sign-in in their browser the first
time a Welvets tool is used. No password or token goes through the chat.

Confirm the connection by calling **`whoami`**. It names the signed-in person,
the workspace every tool works in, the access level of the connection, and
`helpUrl`, the page to read for questions about Welvets. Then call
**`list_runs`** to see recent activity. If `whoami` isn't available in this
chat, ask the person to start a new chat and try again.

**Only if the plugin's connection isn't available**, connect by hand with the
same address. Run the first line yourself. Only the person can run the second,
because the sign-in needs a real terminal: ask them to paste it into their own
terminal, and tell them that is why.

Claude Code:

```
claude mcp add --transport http --scope user --client-id welvets-claude-code welvet https://mcp.welvets.com/mcp
claude mcp login welvet
```

Codex:

```
codex mcp add welvet --url https://mcp.welvets.com/mcp --oauth-client-id welvets-codex
codex mcp login welvet --scopes read
```

That Codex line gives `read` access. For `manage`, add `scopes = ["manage"]`
to `[mcp_servers.welvet]` in `~/.codex/config.toml`, then run
`codex mcp login welvet --scopes manage`.

If the sign-in ends with `Authentication timeout`, ask the person to run the
login line again. Never use any other address for Welvets, and never guess one.

**A tool with no browser, such as CI,** uses an API token instead: the person
creates one in the Welvets app under **settings**, picks `read` or `manage`,
and keeps it in that tool's secret store. Never ask for a token in the chat and
never write one into a file.

## 2. Access: read and manage

- A **`read`** connection lists and inspects. The tools that change things are
  not listed for it, and a call to one is refused.
- A **`manage`** connection can also change things, such as turning a welvet
  on. Every change is recorded against the person who made it.
- Prefer `read` for looking. Use `manage` only when the person wants a change.

When a tool you expect is missing, or a call is refused for its access level,
the connection has `read` access only. Ask the person to sign in again and
allow `manage` access, for example from `/mcp` in Claude Code.

## 3. The tools, and when to use each

The server's own `tools/list` answer is the final word: a tool named here that
the server doesn't list is not offered to this connection.

A tool marked **manage** needs `manage` access; every other tool works with
`read`. Every argument that names a Habitat is `habitat`: the Habitat's id or
its exact name. A name that two Habitats share is refused, and the error lists
their ids. Results name a Habitat by `habitatId`. A tool that deletes or clears
something answers `{"done": true}`. A failed call answers with one sentence
that says what to do, then a line of JSON: `{ code, reason?, details? }`.

### Who you are and the workspace at a glance

- **`whoami`**: who is signed in, the workspace, the access level, and
  `helpUrl`. Call it first in every session.
- **`get_workspace_overview`**: a short overview of the workspace. Omit
  `sections` for all of them, or pick from `runs`, `queens`, `connections`,
  `sources`, `usage`, `habitats`, `deadLetters` and `summary`. The `usage`
  section answers `not-offered` while Welvets doesn't offer usage. Summary
  ranges are `since-visit`, `7d`, `30d` and `period`; `since` is valid only for
  `since-visit`.
- **`get_event_traffic`** `{ source }`: how many events `linear` or `github`
  sent in each minute of the last 15 minutes. Use it to check whether events
  are arriving right now.

### Runs and tasks

- **`list_runs`** / **`get_run`**: runs, newest first, each with its outcome.
  `get_run` returns one run with its task and the first page of that task's
  log. Filter by exact event id, `habitat`, welvet, status, or source
  (`linear`, `github` or `custom`), and continue with the returned cursor.
  `system: true` includes runs started by Welvets' own schedule tick.
- **`list_tasks`** / **`get_task`**: tasks, filtered by `state` or `queenId`,
  with `limit` (at most 100) and a cursor. `get_task` returns one task with a
  page of its log. `get_run` and `get_task` both page the log with
  `logAfterSeq` (the previous page's `nextSeq`, exclusive) and `logLimit` (at
  most 5000); one page holds at most 44 chunks.

### Habitats

- **`list_habitats`** / **`get_habitat`**: the Habitats and the welvets
  activated in them, at their exact versions and runtime sources. Use them
  before any rollout to find Habitat ids, activation ids, versions and sources.
- **`export_habitat_template`**: a Habitat as a template, with its welvets,
  versions and on or off, without settings.
  **`preview_habitat_template`**: checks a template without writing anything.
- **`create_habitat`** / **`update_habitat`** / **`delete_habitat`** (manage):
  create, rename or delete a Habitat. `update_habitat` also switches full
  recording of match checks. `delete_habitat` removes every activation in the
  Habitat, for good.
- **`import_habitat_template`** `{ name, template }` (manage): creates a
  Habitat from a template. Check the template with `preview_habitat_template`
  first.

### Library, versions and activations

- **`list_library`**: the welvet and enricher versions the workspace can
  activate, each with its settings schema. A working copy's row also has a
  `runtimeSource` object. Use the exact row to pick both the version and the
  source. It only reads what the library holds and never looks for newly
  published versions: call `check_for_new_versions` first when you need them.
- **`preview_welvet_update`** `{ habitat, activationId, targetVersion,
  runtimeSource? }`: shows, without writing, what moving an activation to an
  exact version and source would do. It lists the settings the move would
  carry over, their `origins`, the `omissions`, any `configErrors`, and the
  `concurrencyToken` a move with explicit `overrides` needs. It is the optional
  dry run of `update_activation`, which maps the values the same way. It reads
  only versions already in the library.
- **`register_welvet_package`** (manage): adds a finished welvet package to
  the library. Use `{ artifactType: "github-oci", image, tag,
  requireSignature? }` for a public GitHub container package, or
  `{ artifactType: "https-archive", url }` for a public archive. An optional
  `sourceRepositoryUrl` is for the record only. Welvets reads the id and
  version from the package and pins its digest or checksum. Writing a welvet
  on the person's computer is the `develop-welvet` skill.
- **`check_for_new_versions`** (manage): safe to repeat. Looks at the
  library's public GitHub container packages, adds each newly published
  version, and reports a failure per source without stopping the others. It is
  the only tool that adds new versions of registered packages. Nothing checks
  on a timer or when a release is pushed, so a new version appears when this
  runs or when the Library page in the Welvets app opens. A move doesn't need
  it: `update_activation` registers the one released version it moves to.
- **`set_package_version_availability`** (manage): makes one exact `welvetId`
  and `version` available to activate, or not. Safe to repeat.
- **`activate_welvet`** `{ habitat, welvetId, version, runtimeSource?,
  overrides?, enabled? }` (manage): activates an exact library row. For a
  working copy, copy the row's whole `runtimeSource` object from
  `list_library`; omit it for a package. Display-only source fields are
  accepted but never decide anything.
- **`update_activation`** `{ habitat, activationId, version?, runtimeSource?,
  overrides?, overrideChanges?, concurrencyToken?, enabled? }` (manage):
  changes an activation.
  - **To change some settings in place**, send only those in
    `overrideChanges`: an object where a value sets that setting and `null`
    clears it, so it falls back to its inherited or default value. The
    activation keeps its other settings, its version and its source, and the
    reply has no `transition`.
  - **To move it to another version or source**, send only the target.
    Welvets keeps the current settings, mapped to the new version exactly as
    `preview_welvet_update` maps them, and replies with the activation and
    `transition: { targetVersion, origins, omissions }`. A released version of
    a registered public GitHub container package that the library doesn't list
    yet is registered first; a version its source has no tag for fails
    `not-found` and registers nothing.
  - When a required value can't carry over, nothing is written: the error's
    `details` name each setting (`missing_required`), and its `transition` says
    what didn't carry over. Call again with the target and only those values in
    `overrideChanges`.
  - A setting the welvet refuses, in place or on a move, writes nothing: the
    error's `details` name the setting with a `code` such as `unknown_field` or
    `wrong_type`.
  - A change in place or such a move needs no `concurrencyToken`. If the
    activation is saved while the call runs, it fails with `conflict` and no
    `reason`, and changes nothing: call it again. A `conflict` with a `reason`,
    such as GitHub access a bound agent lacks, doesn't clear on a retry: tell
    the person.
  - Explicit `overrides` replace every value, on a move too, and a move with
    them needs the preview's fresh `concurrencyToken` (`invalid-request`
    without it, `conflict` when it is stale). Send `overrideChanges` or
    `overrides`, never both.
  - A call refused for something it sent, such as both `overrideChanges` and
    `overrides`, an unknown or mistyped argument or a bad `runtimeSource`,
    answers `invalid-request` with `reason: "request-invalid"` and
    `details: [{ field, message }]`. `field` names what to fix, dotted for a
    nested one such as `runtimeSource.channel`, and `message` says why. Fix
    that field and call again; nothing was written.
- **`deactivate_welvet`** `{ habitat, activationId }` (manage): removes an
  activation. The welvet stays in the library.

### Settings, setting types and enrichers

- **`list_config_defaults`** `{ habitat? }`: the workspace's or a Habitat's
  default values for shared settings, such as the Linear team, and the values
  in effect.
- **`set_config_default`** / **`clear_config_default`** (manage): set or clear
  one shared setting's default for the workspace, or for a Habitat when
  `habitat` is given.
- **`list_binding_definitions`** `{ name? }`: the workspace's custom setting
  types, or only the one named, in `definitions`.
- **`create_binding_definition`** `{ name, displayName, description,
  descriptor }` / **`update_binding_definition`** (also needs the type's
  current `generation`) / **`delete_binding_definition`** `{ name, generation }`
  (manage): manage custom setting types. Update and delete use the
  `generation` that `list_binding_definitions` returns; delete refuses a type
  that a welvet still uses.
- **`list_enrichers`** `{ enricherId? }`: the workspace's enrichers, or only
  the one named. An enricher is a package that adds facts to an event that
  arrives thin, and publishes a fuller enriched event that welvets can listen
  for. Each shows whether it is switched on, its version, the event type it
  produces and the activations that listen for it. Its `settings` field holds
  the enrichment level limit (`levelLimit`, `defaultLevelLimit`,
  `maximumLevelLimit`).
- **`set_enricher`** `{ enricherId, version?, enabled? }` (manage, owners
  only): switches an enricher on or off for the whole workspace.
- **`set_enrichment_level_limit`** `{ levelLimit }` (manage, owners only): how
  many enrichers in a row may build on one event, from 1 to 10.

### Queens

- **`list_queens`**: the workspace's Queens and whether each is online.
- **`get_queen`** `{ queenId, welvetId? }`: one Queen's status, what it can run
  and its installed welvets; with `welvetId`, that one installed welvet
  instead.
- **`get_claim_recovery`** `{ queenId, recoveryId }`: the saved result of an
  owner's recovery of a Queen's stuck claims.
- **`get_queen_identity_recovery`** `{ queenId }` (owners only, with `read` or
  `manage`): where a Queen's sign-in recovery stands after Welvets refused its
  credential: `pending-approval`, `approved`, `recovered` or `expired`. A
  pending request carries `approvalUrl`, the page in the Welvets app where the
  owner approves it. Not found means no recovery has started; a member who
  isn't an owner gets 403. This is not the claim recovery of
  `get_claim_recovery`. See the flow in section 6.
- **`preview_claim_recovery`** `{ queenId, action, claimIds? }` (manage,
  owners only): shows, without writing, which of a Queen's stuck claims a
  recovery would resolve as `abandon` or `fail`, with a token to run it.
  **`run_claim_recovery`** `{ queenId, previewToken, idempotencyKey, reason? }`
  (manage, owners only) resolves exactly the previewed claims and frees their
  slots. It never runs the work again; read the result with
  `get_claim_recovery`.

### Events and failures

- **`list_events`** / **`get_event`**: the events Welvets received, newest
  first, or one event with what became of it and, when small, its body. The
  list's source filter takes `linear` or `github`; without a filter it can also
  show `custom` events. Schedule ticks are hidden unless `system: true`.
  Continue only with the returned cursor. An event never includes a provider's
  credentials.
- **`list_failures`** `{ kind, limit?, cursor? }`: failures, newest first,
  without raw bodies. `kind: "delivery"` is for provider deliveries that
  failed to arrive, `kind: "enrichment"` for failed enrichments. Each row
  carries the `failureId` the two tools below take.
- **`retry_failure`** `{ kind, failureId }` (manage): a delivery goes through
  again, and a repeat lands on the same event; an enrichment is offered again
  to its one enricher, within a day of the event, and no welvet runs again for
  it. **`discard_failure`** `{ kind, failureId, note? }` (manage): resolves it
  without retrying.

### Connections and agents

- **`list_connections`**: which Linear workspaces, GitHub organizations and
  other providers are connected, without credentials. Use it to check the
  setup before expecting events.
- **`list_connected_resources`** `{ provider, kind, team? }`: ids to use in
  settings. For `provider: "linear"`, `kind` is `teams`, `projects`, `agents`
  or `workflow-states` (pass a `team` id returned for `teams`); for
  `provider: "github"`, `kind` is `repositories` or `actors`. Each resource has
  `id`, `name`, and sometimes `key` and `context`. Copy ids unchanged into
  previews and changes. It never returns credentials.
- **`list_agents`** `{ agentId? }`: the workspace's agents, the Linear app
  users and GitHub Apps its welvets act as, or only the one named, with
  identity, status and setup state. Keys are never returned.
- **`prepare_agent`** (manage): starts a new Linear or GitHub agent, or
  continues one by `agentId`, and returns the setup values, none of them
  secret, and `finishUrl`, the page where the person finishes it. For GitHub,
  `githubAccess` names the welvets (`{welvetId, version}`) or activations
  (`{habitatId, activationId}`) whose declared GitHub access the app should
  ask for, or lists `permissions` and `events` in GitHub's own names. It never
  takes or returns a key.
- **`bind_agent`** / **`unbind_agent`** `{ agentId, habitat, activationId }`
  (manage): make an activation's runs act as an agent in its provider, or
  stop. One agent per provider per activation. A GitHub agent must be
  installed with the access the welvet declares; otherwise the error lists
  exactly what to allow on GitHub.

### What no tool does

No tool shows usage, a provider token, a secret, an agent key or a Queen's
registration code. No tool revokes, drains, suspends, unsuspends or archives a
Queen, handles billing, or approves a Queen's sign-in recovery, whatever the
access level. Only an owner signed in to the Welvets app approves a recovery,
at the `approvalUrl` that `get_queen_identity_recovery` returns. Those stay in
the Welvets app or aren't offered. Never tell the person a tool exists for
them.

## 4. Worked flow: "what did my welvets do today?"

1. **`whoami`**: confirm the workspace and access level.
2. **`list_runs`**: the newest runs with their outcomes. Filter if it helps,
   by Habitat, welvet, exact event, source or status. Pass `system: true` to
   include runs started by the schedule tick, which are hidden by default.
   Follow `nextCursor` until the period the person asked about is covered.
3. For anything worth a closer look, **`get_run`** for the whole story, then
   **`get_task`** on its task to read exactly what the welvet did or why it
   failed. Continue a log with the previous page's `nextSeq` as `logAfterSeq`.
4. Answer in short, plain lines, present tense, with no internal ids, for
   example "reviewed 3 pull requests · planned one ticket · found nothing to
   fix".

## 5. Worked flow: a staged version rollout

An activation runs one exact version; nothing follows "latest". Updating is a
deliberate move of one activation at a time, so a staged rollout is the
natural way: move one Habitat, watch it, then move the rest. Rolling back is a
move to the previous version.

1. **`check_for_new_versions`**, then **`list_library`**: pick the exact target
   row, with its `runtimeSource` for a working copy, and check the settings
   schema for changed settings. `list_library` never looks for new versions,
   so call `check_for_new_versions` first for a version just released; if the
   version is still missing, read that source's `errors` in its result. The
   move in step 4 registers a released version that is still not listed.
2. **`list_habitats`**: find the Habitats where this welvet is activated, and
   note each activation's `activationId`, version and source. Pick **one**
   Habitat to go first, ideally one where little is at stake.
3. **Is anything running?** Call **`list_runs`** with `status: "working"` and
   that Habitat's `habitat` and `welvet`. With `status` working, the list is
   every matching run that is working now, in one page with no `nextCursor`,
   however busy the workspace is. If `runs` isn't empty, wait for them to
   finish, or move knowingly and tell the person which runs are in flight. If
   `capped` is true, more runs are working than were returned. The running
   set in `get_workspace_overview` is the same list for the whole workspace,
   without filters. The list doesn't cover events that are still `queued` or
   `checking`, or that arrive during the move, so move during a quiet moment:
   an event that arrives while the activation changes can still fail.
4. **`update_activation`** `{ habitat, activationId, version }` on that first
   Habitat, in one call. For a working copy, also pass the listed
   `runtimeSource`; to move from a working copy to a package, pass
   `runtimeSource: {"type":"package"}`. The activation keeps its settings,
   mapped to the new version. Read the reply's `transition`: `origins` say
   where each value came from, and `omissions` list each value that didn't
   carry over, with the reason.
   - If an omission wasn't intended, move back (step 6), then repeat this move
     with the intended value in `overrideChanges`. A preview after moving back
     doesn't show the omission again, because it reads the new version's saved
     copy, which no longer has the value.
   - If the call fails naming required settings, nothing changed: call it
     again with the same `version` and only those values in `overrideChanges`.
     Without the `version`, they would change the settings in place instead.
   - If it fails with `conflict` and no `reason`, the activation was saved
     meanwhile: call it again. A `conflict` with a `reason` doesn't clear on a
     retry.
   - If the welvet isn't activated in that Habitat, use **`activate_welvet`**
     instead, after confirming the person wants a new activation.

   **Optional dry run:** **`preview_welvet_update`** before step 4, with the
   same ids, the target version and any working-copy `runtimeSource`, shows
   the same `overrides`, `origins`, `omissions` and `configErrors` without
   writing. Use it when step 1 shows changed settings or the person wants to
   approve the mapping, and don't move through unresolved errors or
   unintended omissions. The preview reads only versions already in the
   library; for one just released, run **`check_for_new_versions`** first.
5. **Watch**: **`list_runs`** filtered to that Habitat and welvet, with
   `status: "working"` for what is running now, and **`get_run`** on the first
   few runs for their task logs, until the new version behaves. Give it real
   events, not just a moment.
6. **Roll forward**: repeat the running check and the move for each other
   Habitat. If a source is unavailable, refresh `list_library` and that
   Habitat and move again. Rolling back is the same move to the previous exact
   target: the values the activation had there come back (origin
   `saved-target`).

Never move every Habitat at once. Exact versions exist so a version can prove
itself in one place before it reaches the others.

## 6. Worked flow: a Queen is suspended or offline

1. **`get_queen`** `{ queenId }` first. Not found means the Queen doesn't
   exist in this workspace. If `suspended` is true, `suspendedReason` says why:
   - `token-reuse`: Welvets refused the Queen's credential because an old one
     was used again. A lost reply while the Queen renewed it causes that, and
     so does a stolen credential. Go on with step 2.
   - `revoked`: final. The Queen can't come back; the person installs a new
     Queen from the Welvets app.
   - `user`: someone suspended it by hand. An owner reinstates it in the
     Welvets app.
2. **`get_queen_identity_recovery`** `{ queenId }` (owners only):
   - **Not found**: the Queen hasn't asked to recover yet. A current Queen
     asks by itself within moments of the refusal, so read this tool again
     shortly. If it is still not found, restart the Queen on its computer;
     there, `<queen> recovery status` shows the request once it is open, where
     `<queen>` is the Queen program's full path (see
     https://welvets.com/help/tools.md).
   - **`pending-approval`**: tell the owner. If you can run
     `<queen> recovery status --json` on that computer, compare its
     `challengeId` with the one this tool returned. The owner approves at
     `approvalUrl` before `expiresAt`. If the owner didn't expect the request,
     or the challenge ids differ, advise against approving and treat it as a
     possibly stolen Queen credential.
   - **`approved`**: nothing to do; the Queen fetches its new credential
     itself.
   - **`recovered`**: done. `get_queen` shows `suspended` false again, and
     keeps `suspendedReason` `token-reuse` as history.
   - **`expired`**: nobody approved in time. A current Queen opens a fresh
     request by itself, about every 20 minutes while it stays refused, so read
     this tool again later. If no new request appears, the Queen is an older
     release that can't renew an expired request, even after a restart: update
     it to the latest Queen release on its computer, which then asks again.
   - **403**: the connection isn't an owner's. Ask an owner to check.
3. Never say you approved a recovery: no tool can. Never ask the person for a
   token, the Queen's credentials or its recovery files.

## Notes

- Start every session with `whoami`. If a tool you expect is missing, the
  connection probably has `read` access where the change needs `manage`.
- For anything about Welvets that the tools don't answer, read
  https://welvets.com/help/agents.md and answer from it. If it doesn't answer
  the question, say so. Don't guess.
