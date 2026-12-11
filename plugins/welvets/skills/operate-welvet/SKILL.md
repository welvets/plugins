---
name: operate-welvet
description: Operates a person's Welvets workspace through the Welvets MCP tools. Reports what their welvets did and why a run failed, checks Queens, events and failed deliveries, and sets up, changes, pauses, upgrades or removes welvets in Habitats with a staged rollout. Use when someone asks what their welvets did, why a run failed, whether their Queen is online, asks to add, change, upgrade or remove a welvet, a Habitat, a setting or an agent, or asks Welvets for something it doesn't do, such as adding a member, buying credits or showing another tool's data.
---

# Operate Welvets

The Welvets MCP tools list and change things in the person's workspace. This
skill says which tools to use for common requests, in what order, and what the
access levels allow.

This skill covers connecting, the `read` and `manage` access levels, how the
tools answer, what no tool does, and three worked flows: what the welvets did,
a staged version rollout, and a Queen that is suspended or offline.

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

Confirm the connection by calling **`welvets:whoami`**. It names the signed-in
person, the workspace every tool works in, the access level of the connection,
and `helpUrl`, a link to Welvets' help for the person. Then call
**`welvets:list_runs`** to see recent activity.

When the Welvets tools are missing from this chat, or the sign-in fails or has
expired, ask the person to sign in again: with `/mcp` in Claude Code, or from
the plugin's Welvets entry under Connectors on claude.ai and in Cowork. Then
ask them to start a new chat. Never use any other address for Welvets, and
never guess one.

## 2. Access: read and manage

- A **`read`** connection lists and inspects. The tools that change things are
  not listed for it, and a call to one is refused.
- A **`manage`** connection can also change things, such as turning a welvet
  on. Every change is recorded against the person who made it.
- Prefer `read` for looking. Use `manage` only when the person wants a change.

When a tool you expect is missing, or a call is refused for its access level,
the connection has `read` access only. Ask the person to sign in again and
allow `manage` access: with `/mcp` in Claude Code, or from the plugin's
Welvets entry under Connectors on claude.ai and in Cowork.

## 3. How the tools answer

The server's own tool list and descriptions are the reference for each tool
and its arguments. A tool that the server doesn't list is not offered to this
connection.

Every argument that names a Habitat is `habitat`: the Habitat's id or its
exact name. A name that two Habitats share is refused, and the error lists
their ids. Results name a Habitat by `habitatId`. A tool that deletes or clears
something answers `{"done": true}`. A failed call answers with one sentence
that says what to do, then a line of JSON: `{ code, reason?, details? }`.

### What no tool does

No tool shows usage, a provider token, a secret, an agent key or a Queen's
registration code. No tool revokes, drains, suspends, unsuspends or archives a
Queen, handles billing, or approves a Queen's sign-in recovery, whatever the
access level. Only an owner signed in to the Welvets app approves a recovery,
at the `approvalUrl` that `welvets:get_queen_identity_recovery` returns. Those
stay in the Welvets app or aren't offered. Never tell the person a tool exists
for them.

- **Members, invites and payments**, credits included, are handled by a person
  in the Welvets web app, https://app.welvets.com. When asked to add a
  teammate or buy credits, call no Welvets tool and say so.
- **Other tools' own data**, such as Linear issues or GitHub pull requests,
  isn't in Welvets. Welvets holds what it did with events from those tools.
  When asked for that data, call no Welvets tool and say so.

## 4. Worked flow: "what did my welvets do today?"

1. **`welvets:whoami`**: confirm the workspace and access level.
2. **`welvets:list_runs`**: the newest runs with their outcomes. Filter if it helps,
   by Habitat, welvet, exact event, source or status. Pass `system: true` to
   include runs started by the schedule tick, which are hidden by default.
   Follow `nextCursor` until the period the person asked about is covered.
3. For anything worth a closer look, **`welvets:get_run`** for the whole story, then
   **`welvets:get_task`** on its task to read exactly what the welvet did or why it
   failed. Continue a log with the previous page's `nextSeq` as `logAfterSeq`.
4. Answer in short, plain lines, present tense, with no internal ids, for
   example "reviewed 3 pull requests · planned one ticket · found nothing to
   fix".

## 5. Worked flow: a staged version rollout

An activation runs one exact version; nothing follows "latest". Updating is a
deliberate move of one activation at a time, so a staged rollout is the
natural way: move one Habitat, watch it, then move the rest. Rolling back is a
move to the previous version.

1. **`welvets:check_for_new_versions`**, then **`welvets:list_library`**: pick the exact target
   row, with its `runtimeSource` for a working copy, and check the settings
   schema for changed settings. `welvets:list_library` never looks for new versions,
   so call `welvets:check_for_new_versions` first for a version just released; if the
   version is still missing, read that source's `errors` in its result. The
   move in step 4 registers a released version that is still not listed.
2. **`welvets:list_habitats`**: find the Habitats where this welvet is activated, and
   note each activation's `activationId`, version and source. Pick **one**
   Habitat to go first, ideally one where little is at stake.
3. **Is anything running?** Call **`welvets:list_runs`** with `status: "working"` and
   that Habitat's `habitat` and `welvet`. With `status` working, the list is
   every matching run that is working now, in one page with no `nextCursor`,
   however busy the workspace is. If `runs` isn't empty, wait for them to
   finish, or move knowingly and tell the person which runs are in flight. If
   `capped` is true, more runs are working than were returned. The running
   set in `welvets:get_workspace_overview` is the same list for the whole workspace,
   without filters. The list doesn't cover events that are still `queued` or
   `checking`, or that arrive during the move, so move during a quiet moment:
   an event that arrives while the activation changes can still fail.
4. **`welvets:update_activation`** `{ habitat, activationId, version }` on that first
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
   - If the welvet isn't activated in that Habitat, use **`welvets:activate_welvet`**
     instead, after confirming the person wants a new activation.

   **Optional dry run:** **`welvets:preview_welvet_update`** before step 4, with the
   same ids, the target version and any working-copy `runtimeSource`, shows
   the same `overrides`, `origins`, `omissions` and `configErrors` without
   writing. Use it when step 1 shows changed settings or the person wants to
   approve the mapping, and don't move through unresolved errors or
   unintended omissions. The preview reads only versions already in the
   library; for one just released, run **`welvets:check_for_new_versions`** first.
5. **Watch**: **`welvets:list_runs`** filtered to that Habitat and welvet, with
   `status: "working"` for what is running now, and **`welvets:get_run`** on the first
   few runs for their task logs, until the new version behaves. Give it real
   events, not just a moment.
6. **Roll forward**: repeat the running check and the move for each other
   Habitat. If a source is unavailable, refresh `welvets:list_library` and that
   Habitat and move again. Rolling back is the same move to the previous exact
   target: the values the activation had there come back (origin
   `saved-target`).

Never move every Habitat at once. Exact versions exist so a version can prove
itself in one place before it reaches the others.

## 6. Worked flow: a Queen is suspended or offline

1. **`welvets:get_queen`** `{ queenId }` first. Not found means the Queen doesn't
   exist in this workspace. If `suspended` is true, `suspendedReason` says why:
   - `token-reuse`: Welvets refused the Queen's credential because an old one
     was used again. A lost reply while the Queen renewed it causes that, and
     so does a stolen credential. Go on with step 2.
   - `revoked`: final. The Queen can't come back; the person installs a new
     Queen from the Welvets app.
   - `user`: someone suspended it by hand. An owner reinstates it in the
     Welvets app.
2. **`welvets:get_queen_identity_recovery`** `{ queenId }` (owners only):
   - **Not found**: the Queen hasn't asked to recover yet. A current Queen
     asks by itself within moments of the refusal, so read this tool again
     shortly. If it is still not found, restart the Queen on its computer;
     there, `<queen> recovery status` shows the request once it is open, where
     `<queen>` is the Queen program's full path, which its installer prints
     after `installed`.
   - **`pending-approval`**: tell the owner. If you can run
     `<queen> recovery status --json` on that computer, compare its
     `challengeId` with the one this tool returned. The owner approves at
     `approvalUrl` before `expiresAt`. If the owner didn't expect the request,
     or the challenge ids differ, advise against approving and treat it as a
     possibly stolen Queen credential.
   - **`approved`**: nothing to do; the Queen fetches its new credential
     itself.
   - **`recovered`**: done. `welvets:get_queen` shows `suspended` false again, and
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

- Start every session with `welvets:whoami`. If a tool you expect is missing,
  the connection probably has `read` access where the change needs `manage`.
- When the tools don't answer a question about Welvets, say so plainly and
  don't guess. The person can read Welvets' help at the `helpUrl` that
  `welvets:whoami` returns.
