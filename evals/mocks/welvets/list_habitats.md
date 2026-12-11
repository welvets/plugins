{
  "habitats": [
    {
      "habitatId": "hab_main",
      "name": "Main",
      "recordChecks": false,
      "activations": [
        {
          "activationId": "act_main_reviewer",
          "welvetId": "reviewer-welvet",
          "version": "0.24.0",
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
          "agents": {}
        }
      ],
      "sharedDefaultCount": 0,
      "createdAt": "2026-12-01T09:00:00Z",
      "updatedAt": "2026-12-01T09:05:00Z"
    },
    {
      "habitatId": "hab_night",
      "name": "Night shift",
      "recordChecks": false,
      "activations": [
        {
          "activationId": "act_night_planner",
          "welvetId": "planner-welvet",
          "version": "1.3.0",
          "enabled": true,
          "overrides": {},
          "configurationComplete": true,
          "configErrors": [],
          "missingProviderConnections": [],
          "runtimeSource": {
            "type": "package"
          },
          "agents": {}
        },
        {
          "activationId": "act_night_reviewer",
          "welvetId": "reviewer-welvet",
          "version": "0.24.0",
          "enabled": true,
          "overrides": {},
          "configurationComplete": true,
          "configErrors": [],
          "missingProviderConnections": [],
          "runtimeSource": {
            "type": "package"
          },
          "agents": {}
        }
      ],
      "sharedDefaultCount": 1,
      "createdAt": "2026-11-20T18:00:00Z",
      "updatedAt": "2026-12-02T08:00:00Z"
    }
  ]
}
