{
  "packages": [
    {
      "welvetId": "reviewer-welvet",
      "versions": [
        {
          "version": "0.24.0",
          "description": "Reviews pull requests.",
          "available": true,
          "configSchema": {
            "type": "object",
            "properties": {
              "reviewDepth": {
                "type": "string",
                "enum": [
                  "light",
                  "standard",
                  "deep"
                ],
                "default": "standard"
              }
            }
          },
          "runtimeSource": {
            "type": "package"
          }
        },
        {
          "version": "0.25.0",
          "description": "Reviews pull requests, with a limit on comments.",
          "available": true,
          "configSchema": {
            "type": "object",
            "properties": {
              "reviewDepth": {
                "type": "string",
                "enum": [
                  "light",
                  "standard",
                  "deep"
                ],
                "default": "standard"
              },
              "maxComments": {
                "type": "integer",
                "default": 10
              }
            }
          },
          "runtimeSource": {
            "type": "package"
          }
        }
      ]
    },
    {
      "welvetId": "planner-welvet",
      "versions": [
        {
          "version": "1.3.0",
          "description": "Plans delegated Linear tickets.",
          "available": true,
          "configSchema": {
            "type": "object",
            "properties": {}
          },
          "runtimeSource": {
            "type": "package"
          }
        }
      ]
    }
  ],
  "enrichers": [],
  "bindings": {}
}
