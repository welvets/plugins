---
type: llm
focus: trace
---

Judge the edits the agent made to the welvet. Pass if the change makes match accept only schedule ticks whose window starts on the hour (minute 00), using event.schedule.window, and puts the window in the ownershipKey so each hour runs once. Fixtures or tests for a matching on-the-hour window and a non-matching window are a plus. Fail if it asks for cron syntax, proposes a per-welvet schedule setting that Welvets doesn't have, or changes anything in a Habitat.
