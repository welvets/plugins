#!/usr/bin/env bash
set -euo pipefail
mkdir -p tick-welvet
cat > tick-welvet/welvet.json <<'JSON'
{
  "manifestVersion": 2,
  "id": "tick-welvet",
  "version": "0.1.0",
  "description": "Posts a summary on every schedule tick.",
  "summary": { "when": [{ "text": "The 10-minute schedule tick arrives" }], "does": [{ "text": "Posts a summary" }] },
  "runtime": { "match": "node index.mjs match", "run": "node index.mjs run" },
  "requiresProviders": ["github"],
  "configSchema": {},
  "requires": { "node": ">=24" }
}
JSON
cat > tick-welvet/index.mjs <<'JS'
import { readFileSync } from "node:fs";

const hook = process.argv[2];
const { event } = JSON.parse(readFileSync(0, "utf8"));

if (hook === "match") {
  const kind = event?.welvets?.kind ?? {};
  const tick = kind.provider === "welvets" && kind.entity === "schedule" && kind.action === "tick";
  console.log(JSON.stringify(tick ? { matched: true, ownershipKey: "tick-welvet" } : { matched: false }));
} else if (hook === "run") {
  console.log("Posting the summary.");
}
JS
