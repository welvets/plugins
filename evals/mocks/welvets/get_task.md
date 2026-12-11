---
expect:
  taskId: string
---

{
  "task": {
    "taskId": "task_b2",
    "state": "failed",
    "queenId": "q_laptop",
    "eventId": "evt_b2",
    "habitatId": "hab_night",
    "activationId": "act_night_planner",
    "welvetId": "planner-welvet",
    "summary": "Planning the invoice export",
    "reason": "The coding agent hit the run's 30-minute time limit.",
    "logChunks": 3,
    "logBytes": 412,
    "createdAt": "2026-12-11T11:02:00Z",
    "updatedAt": "2026-12-11T11:32:00Z"
  },
  "logs": {
    "taskId": "task_b2",
    "logs": [
      {
        "sequence": 1,
        "content": "Reading the ticket and the repository.",
        "byteCount": 34
      },
      {
        "sequence": 2,
        "content": "Running the full test suite to see the current state.",
        "byteCount": 53
      },
      {
        "sequence": 3,
        "content": "Stopped: the run reached its 30-minute time limit before the plan was written.",
        "byteCount": 80
      }
    ],
    "nextSeq": 3
  }
}
