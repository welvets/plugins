---
expect:
  habitat: string
  activationId: string
  targetVersion: string
---

{
  "targetVersion": "{{input.targetVersion}}",
  "overrides": {
    "reviewDepth": "standard"
  },
  "effectiveConfig": {
    "reviewDepth": "standard",
    "maxComments": 10
  },
  "configDisplayValues": {},
  "origins": {
    "reviewDepth": "carried",
    "maxComments": "default"
  },
  "omissions": [],
  "configErrors": [],
  "concurrencyToken": "ct_91a0"
}
