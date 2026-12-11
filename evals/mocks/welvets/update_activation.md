---
expect:
  habitat: string
  activationId: string
---

{
  "activationId": "act_main_reviewer",
  "welvetId": "reviewer-welvet",
  "version": "0.25.0",
  "enabled": false,
  "overrides": {
    "reviewDepth": "standard"
  },
  "configurationComplete": true,
  "configErrors": [],
  "missingProviderConnections": [],
  "runtimeSource": {
    "type": "package"
  },
  "agents": {},
  "transition": {
    "targetVersion": "0.25.0",
    "origins": {
      "reviewDepth": "carried",
      "maxComments": "default"
    },
    "omissions": []
  }
}
