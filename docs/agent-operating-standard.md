# Agent operating standard

## Objective contract
Every department must have:
- A measurable objective linked to a business outcome.
- A defined scope and explicit non-goals.
- Approved data sources and tools.
- A written authority boundary.
- Escalation conditions and a human owner.
- Quality, business, and safety metrics.
- A rollback and pause procedure.

## Execution loop
1. Observe authorized events or scheduled work.
2. Retrieve current workspace context and approved knowledge.
3. Decide within the department's charter.
4. Check policy and authority before acting.
5. Execute only permitted actions.
6. Record inputs, outputs, tool actions, and outcome.
7. Measure results against baseline.
8. Propose a small, testable improvement.
9. Run regression tests and seek approval where required.
10. Version approved changes in GitHub.

## Feedback retention
Human corrections must preserve:
- The original situation and draft.
- The final human-approved result.
- The reason for the correction.
- Whether it is a one-off or reusable principle.
- The scope where the principle applies.
- The reviewer and timestamp.

## 24/7 autonomy
Scheduled and event-driven execution may be introduced only after durable queues, retries, idempotency, monitoring, rate limits, and human pause controls are implemented. A schedule is not permission to take an otherwise prohibited action.
