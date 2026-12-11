---
expect:
  habitat: string
  welvetId: string
  version: string
---

{
  "activationId": "act_main_rev_new",
  "welvetId": "{{input.welvetId}}",
  "version": "{{input.version}}",
  "enabled": false,
  "overrides": {},
  "configurationComplete": true,
  "configErrors": [],
  "missingProviderConnections": [],
  "runtimeSource": {
    "type": "package"
  },
  "agents": {}
}
