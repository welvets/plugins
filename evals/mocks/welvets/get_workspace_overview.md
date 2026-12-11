{
  "asOf": "2026-12-11T16:00:00Z",
  "runs": {
    "state": "ok",
    "data": {
      "recent": [
        {
          "runId": "run_c3",
          "welvetId": "reviewer-welvet",
          "status": "done",
          "outcome": "Reviewed the pull request and left 2 comments."
        },
        {
          "runId": "run_b2",
          "welvetId": "planner-welvet",
          "status": "failed",
          "outcome": "Stopped: the coding agent ran out of time."
        },
        {
          "runId": "run_a1",
          "welvetId": "planner-welvet",
          "status": "done",
          "outcome": "Nothing to do: the ticket already had a plan."
        }
      ],
      "failedRecent": 1,
      "working": []
    }
  },
  "queens": {
    "state": "ok",
    "data": {
      "queens": [
        {
          "queenId": "q_laptop",
          "hostname": "studio-laptop",
          "status": "online"
        }
      ]
    }
  },
  "connections": {
    "state": "ok",
    "data": {
      "providers": [
        {
          "provider": "github",
          "connections": [
            {
              "name": "acme"
            }
          ]
        },
        {
          "provider": "linear",
          "connections": [
            {
              "name": "Acme"
            }
          ]
        }
      ]
    }
  },
  "sources": {
    "state": "ok",
    "data": {
      "sources": [
        {
          "source": "github",
          "lastEventAt": "2026-12-11T15:42:00Z"
        },
        {
          "source": "linear",
          "lastEventAt": "2026-12-11T11:02:00Z"
        }
      ]
    }
  },
  "usage": {
    "state": "not-offered"
  },
  "habitats": {
    "state": "ok",
    "data": {
      "habitats": [
        {
          "habitatId": "hab_main",
          "name": "Main",
          "activations": 1,
          "enabled": 0
        },
        {
          "habitatId": "hab_night",
          "name": "Night shift",
          "activations": 2,
          "enabled": 2
        }
      ]
    }
  },
  "deadLetters": {
    "state": "ok",
    "data": {
      "open": 0
    }
  },
  "summary": {
    "state": "ok",
    "data": {
      "range": "7d",
      "providerEvents": 41,
      "successfulRuns": 12,
      "prior": {
        "providerEvents": 35,
        "successfulRuns": 10
      }
    }
  }
}
