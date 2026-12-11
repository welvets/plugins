# First welvet starter

## Contents

- When to propose it
- Starter files
- Scenarios
- Agent flow

This is the starter from the public guide
[write your own welvet](https://welvets.com/help/write-your-own-welvet.md),
with the same files and scenarios.

## When to propose it

Propose it when the person has no welvet yet or asks to get started, in one
sentence: a welvet that needs no connected tool, runs on the 10-minute
schedule tick and reports a message, tested on this computer, attached as a
working copy and shown running in a separate Habitat, with nothing published.
If the person wants a different first welvet, build that instead.

## Starter files

Create a new `first-welvet` folder in a place the person chooses. Never
overwrite or merge into an existing folder. Nothing needs building, so the
folder is the ready folder. Plain JavaScript is on purpose: the starter needs
no toolchain. TypeScript stays the default for other new welvets.

`first-welvet/welvet.json`:

~~~json
{
  "manifestVersion": 2,
  "id": "first-welvet",
  "version": "0.1.0",
  "description": "Reports a message on every 10-minute schedule tick.",
  "summary": {
    "when": [{ "text": "The 10-minute schedule tick arrives" }],
    "does": [{ "text": "Reports the configured message and the tick's window" }]
  },
  "runtime": {
    "match": "node index.mjs match",
    "run": "node index.mjs run",
    "final": "node index.mjs final"
  },
  "configSchema": {
    "message": {
      "type": "string",
      "default": "Hello from my first welvet",
      "description": "Message reported for each tick."
    }
  },
  "requires": { "node": ">=24" }
}
~~~

`first-welvet/index.mjs`:

~~~js
import { createInterface } from "node:readline";

// Queen writes one JSON line and may keep stdin open, so read only that line.
let context = {};
for await (const line of createInterface({ input: process.stdin })) {
  context = JSON.parse(line);
  break;
}
process.stdin.destroy();

const hook = process.argv[2];
const kind = context.event?.welvets?.kind ?? {};
const window = context.event?.schedule?.window ?? "";
const tick = kind.provider === "welvets" && kind.entity === "schedule" && kind.action === "tick";

let result;
if (hook === "match") {
  result = tick ? { matched: true, ownershipKey: `first-welvet-${window}` } : { matched: false };
} else if (hook === "run") {
  result = { outcome: `${context.config?.message} (${window})` };
} else {
  result = { acknowledged: true };
}
console.log(JSON.stringify(result));
~~~

## Scenarios

Save both next to the `first-welvet` folder, not inside it.

`tick.json`:

~~~json
{
  "kind": { "provider": "welvets", "entity": "schedule", "action": "tick" },
  "event": {
    "schedule": { "habitatId": "hab_local", "window": "2026-11-04T12:10:00Z", "interval": "10m0s" }
  }
}
~~~

`not-a-tick.json`:

~~~json
{
  "kind": { "provider": "custom", "entity": "note", "action": "created" },
  "event": {},
  "expect": { "outcome": "noop" }
}
~~~

## Agent flow

1. Confirm Node 24 or later and the Queen program (`<queen> --version`, where
   `<queen>` is its full path, as `SKILL.md` explains).
2. Run both scenarios with absolute paths:

   ~~~sh
   <queen> author test --dir <absolute-first-welvet> --scenario <absolute-tick.json> --json
   <queen> author test --dir <absolute-first-welvet> --scenario <absolute-not-a-tick.json> --json
   ~~~

   Expect `"ok":true` from both: outcome `succeeded` with `runOutcome`
   `Hello from my first welvet (2026-11-04T12:10:00Z)`, then outcome `noop`.
   Fix anything else before going on.
3. Attach the folder:

   ~~~sh
   <queen> local attach --dir <absolute-first-welvet> --json
   ~~~

   For a named Queen, add `--instance <queen name>`; `<queen> setup list`
   shows each Queen on this computer by its `instance`. If attach reports
   "Queen service is not running for state directory …", or the person runs
   the Queen in Docker, explain that a working copy needs a Queen installed on
   this computer with the regular install, because a Queen in Docker sees
   only its own storage, not the folder. Stop there until one is running.
4. Cross the Habitat gate in `SKILL.md` section 4. Unless the person already
   allowed creating a separate Habitat, ask:

   > Both scenarios pass and the working copy is attached. Should I create a
   > separate Habitat, such as "first welvet", and turn the starter on there?
   > It runs every 10 minutes until it is paused.

5. With permission, follow [habitat-mcp.md](habitat-mcp.md): `welvets:whoami`
   (`manage` access), `welvets:list_queens` (the Queen is online), `welvets:list_library` (the
   `first-welvet` row with version `working`), `welvets:create_habitat`, then
   `welvets:activate_welvet` with the new Habitat's id as `habitat`,
   `welvetId: "first-welvet"`, `version: "working"`, the listed
   `runtimeSource` copied exactly, and `enabled: true`.
6. The first tick comes at the next 10-minute mark in UTC. After it, call
   `welvets:list_runs` with the new Habitat's id as `habitat`,
   `welvet: "first-welvet"` and `system: true`, then `welvets:get_run` for the run.
   Tell the person that tick runs appear in Activity only with "show system
   runs" on. If no run appears after the mark, check that `welvets:list_queens` shows
   the Queen online and that `welvets:get_queen` lists `node` as available, at version
   24 or later.
7. Report the run's outcome, then offer to pause it (`welvets:update_activation` with
   `enabled: false`), remove the activation (`welvets:deactivate_welvet`), or detach
   the working copy (`<queen> local remove --id first-welvet --yes`, which
   leaves the files alone). Do each only when the person agrees.

Don't publish, register or version the starter. To run less often, point the
person to [the schedule tick](https://welvets.com/help/what-welvets-does.md#the-schedule-tick)
or [Schedule ticks](welvet-contract.md#schedule-ticks).
