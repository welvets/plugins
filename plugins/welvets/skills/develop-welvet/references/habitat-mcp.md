# Habitat testing with the Welvets MCP tools

## Permission boundary

Don't enter this workflow unless the person has explicitly allowed trying the
working copy in a Habitat. Permission in the first request counts. A general
permission to test doesn't allow changing an unclear or existing setup.

If the person didn't name a target, look at the Habitats without changing
anything. Ask them to choose when more than one target is plausible, or when
every target has an existing activation that would change. Creating a separate
Habitat needs explicit permission. Never repurpose or delete an existing
Habitat to make room.

## Look before writing

Use the Welvets MCP tools in this order:

1. `welvets:whoami` to confirm the workspace and the access level.
2. `welvets:list_queens` to confirm the local Queen is online and can run the welvet.
3. Attach or sync the ready folder locally.
4. `welvets:list_library` to find the matching working-copy row.
5. `welvets:list_habitats`, and `welvets:get_habitat` when needed, to look at the target and
   its current activations.

`manage` access is needed only to change activations. `read` access is enough
to look, to preview a move and to watch runs.

## Pick the exact working revision

From `welvets:list_library`, pick the row that matches the welvet id, the local Queen
and the current working revision. Use `version: "working"` and copy its
`runtimeSource` object exactly into the activation call. The tools accept the
display fields `welvets:list_library` returns, but only `type`, `queenId`, `channel`
and `revision` decide anything. Never build those fields from memory and
never give a source path.

Check the settings against the schema returned for that library row. Don't
copy settings from another version without checking them.

Before calling a tool that changes something:

- confirm the target Habitat with the person when it wasn't already explicit;
- describe any existing activation that would change;
- don't replace, turn off or update an existing activation without explicit
  permission for that change;
- prefer adding the working copy to a test Habitat the person approved.

## Create or change an activation safely

For a new activation, call `welvets:activate_welvet` with the chosen `habitat`,
`welvetId`, exact `version`, the listed `runtimeSource`, reviewed `overrides`,
and the intended `enabled` value. Package rows have no `runtimeSource`;
leaving it out keeps the package behaviour.

To move an existing activation to another version or source:

1. Optionally, call `welvets:preview_welvet_update` with `habitat`, `activationId`,
   `targetVersion` and the chosen working-copy `runtimeSource` (leave
   `runtimeSource` out when the target is a package). Without writing, it
   shows the `overrides` the move would carry over, their `origins`, the
   `omissions` and any `configErrors`. Preview first when the schema changed
   or the person wants to approve the mapping, and make every omission
   intentional before writing.
2. Check whether anything is running: call `welvets:list_runs` with
   `status: "working"`, `habitat` and `welvet` for this activation. With
   `status` working, the list is every matching run working now, in one page
   with no `nextCursor`. If `runs` isn't empty, wait for them to finish or
   tell the person which runs are in flight before moving. If `capped` is
   true, more are working than were returned. Events still `queued` or
   `checking`, or arriving during the move, are not in this list, so move
   during a quiet moment.
3. Call `welvets:update_activation` with `habitat`, `activationId` and the exact
   target `version`. For a working-copy target, pass the listed
   `runtimeSource`. To change a working-copy activation to a package, pass
   `runtimeSource: {"type":"package"}`. Leave `runtimeSource` out only to keep
   the activation's current source. The activation keeps its settings, mapped
   to the new version as the preview maps them, and the reply's `transition`
   gives their `origins` and `omissions`.
4. If the update fails naming required settings (`missing_required`), nothing
   changed: call it again with the same `version` and only those values in
   `overrideChanges` (a value sets the setting, `null` clears it). Without the
   `version`, `overrideChanges` changes the settings in place instead. If it
   fails with `conflict` and no `reason`, the activation was saved meanwhile:
   read it again and repeat. A `conflict` with a `reason`, such as GitHub
   access a bound agent lacks, doesn't clear on a retry.

Sending explicit `overrides` instead replaces every value, and a move with
them needs the preview's fresh `concurrencyToken`.

The preview doesn't permit the update. The earlier Habitat permission must
cover this exact change to an existing activation.

If a preview or update reports a stale token, an unavailable source, a
mismatch, a missing activation or another workspace, make no substitute
change. Refresh `welvets:list_library` and `welvets:get_habitat`, then preview again. Ask the
person when the refreshed target differs from what they allowed.

## GitHub agent before the first run

A welvet that writes in GitHub acts as a GitHub agent bound to its
activation. Without one, its runs act as Welvets' own GitHub App, and their
token can do no more than that app's installation was granted. Declare
`githubAccess` before activating, then, with the activation created
`enabled: false`:

1. `welvets:list_agents`. To reuse an installed GitHub agent, go to step 4.
2. `welvets:prepare_agent` with `provider: "github"` and
   `githubAccess: {"activations": [{"habitatId": "…", "activationId": "…"}]}`,
   so the app asks for exactly the welvet's access.
3. Tell the person in one sentence what the agent is for and give them
   `finishUrl`: they create the app on GitHub and install it in their
   browser. Give no terminal command and never ask for a key. Then call
   `welvets:list_agents` with its `agentId` until its `status` is `waiting-for-event`
   or `ready`.
4. `welvets:bind_agent` with the agent and the activation. On
   `github-access-missing`, tell the person what the error's `details` list to
   allow, then bind again.
5. `welvets:get_habitat`: the activation's `agents.github` is the agent's id. Only
   then turn the activation on and trigger a test.

Each agent is one GitHub App, and GitHub shows its name on everything a bound
activation's runs do. [Agents](https://welvets.com/help/what-welvets-does.md#agents)
has the same steps.

## Watch a real run

A successful activation proves the settings, not the behaviour. Use a safe
event the person approved, or ask the person to cause the trigger when there
is no safe one you can cause. Don't fake a provider event or cause an outside
side effect without permission.

Then use:

1. `welvets:list_runs` filtered to the Habitat and welvet, with `status: "working"`
   for the runs in progress now;
2. `welvets:get_run` for the chosen run;
3. `welvets:list_tasks` when it is unclear which task belongs to it;
4. `welvets:get_task` for the exact task output, continuing its log with the last
   page's `nextSeq` as `logAfterSeq`.

Report whether the trigger was seen, the run's outcome, and the log lines that
show it. Don't call the Habitat test done when only the activation succeeded.

## Leave things on purpose

Don't remove the working copy, delete a Habitat or restore an earlier
activation by yourself. Say what stays attached or activated, and ask before
cleaning up unless the person already allowed that exact clean-up.
