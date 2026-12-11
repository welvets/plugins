{
  "runs": [
    {
      "runId": "run_c3",
      "kind": "task",
      "status": "done",
      "outcome": "Reviewed the pull request and left 2 comments.",
      "welvet": {
        "id": "reviewer-welvet"
      },
      "habitat": {
        "id": "hab_night"
      },
      "queen": {
        "id": "q_laptop"
      },
      "event": {
        "id": "evt_c3",
        "source": "github",
        "type": "pull_request.opened",
        "title": "Add retry to the export job",
        "ref": "acme/shop#212"
      },
      "taskId": "task_c3",
      "createdAt": "2026-12-11T15:42:00Z",
      "updatedAt": "2026-12-11T15:49:00Z"
    },
    {
      "runId": "run_b2",
      "kind": "task",
      "status": "failed",
      "outcome": "Stopped: the coding agent ran out of time.",
      "welvet": {
        "id": "planner-welvet"
      },
      "habitat": {
        "id": "hab_night"
      },
      "queen": {
        "id": "q_laptop"
      },
      "event": {
        "id": "evt_b2",
        "source": "linear",
        "type": "AgentSessionEvent.created",
        "title": "Plan the invoice export"
      },
      "taskId": "task_b2",
      "reason": "The coding agent hit the run's 30-minute time limit.",
      "errorCode": "time_limit",
      "createdAt": "2026-12-11T11:02:00Z",
      "updatedAt": "2026-12-11T11:32:00Z"
    },
    {
      "runId": "run_a1",
      "kind": "task",
      "status": "done",
      "outcome": "Nothing to do: the ticket already had a plan.",
      "welvet": {
        "id": "planner-welvet"
      },
      "habitat": {
        "id": "hab_night"
      },
      "queen": {
        "id": "q_laptop"
      },
      "event": {
        "id": "evt_a1",
        "source": "linear",
        "type": "AgentSessionEvent.created",
        "title": "Rename the billing page"
      },
      "taskId": "task_a1",
      "createdAt": "2026-12-11T08:15:00Z",
      "updatedAt": "2026-12-11T08:16:00Z"
    }
  ],
  "count": 3,
  "examined": 3,
  "capped": false
}
