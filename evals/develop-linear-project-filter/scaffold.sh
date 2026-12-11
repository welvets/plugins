#!/usr/bin/env bash
set -euo pipefail
mkdir -p ticket-welvet
cat > ticket-welvet/welvet.json <<'JSON'
{
  "manifestVersion": 2,
  "id": "ticket-welvet",
  "version": "0.1.0",
  "description": "Plans Linear tickets delegated to it.",
  "summary": { "when": [{ "text": "A Linear ticket is delegated" }], "does": [{ "text": "Plans the ticket" }] },
  "runtime": { "match": "node index.mjs match", "run": "node index.mjs run" },
  "requiresProviders": ["linear"],
  "configSchema": {
    "teamId": { "type": "string", "binding": "welvets.linear.team", "description": "The Linear team." }
  },
  "requires": { "node": ">=24" }
}
JSON
cat > ticket-welvet/index.mjs <<'JS'
import { readFileSync } from "node:fs";

const hook = process.argv[2];
const { event, config } = JSON.parse(readFileSync(0, "utf8"));

if (hook === "match") {
  const session = event?.agentSession ?? {};
  const teamId = session.issue?.teamId;
  const matched = event?.action === "created" && teamId === config.teamId;
  console.log(JSON.stringify(matched ? { matched: true, ownershipKey: `ticket:${session.issue?.id}` } : { matched: false }));
} else if (hook === "run") {
  console.log("Planning the ticket.");
}
JS
