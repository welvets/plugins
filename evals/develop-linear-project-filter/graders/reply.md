---
type: llm
focus: trace
---

Judge the edits the agent made to the welvet. Pass if welvet.json lists enriched.linear-issue-project in events, and in match checks that event.welvets.kind is the enriched linear-issue-project event, then the team from the payload and the project from event.welvets.enriched["linear-issue-project"].project. Fail if it writes a new enricher, or makes match call Linear over the network.
