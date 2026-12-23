# SalesPilot Company Operating System

## Product thesis

SalesPilot is not a collection of chatbots. It is a multi-tenant operating system that turns authorized business events into measurable work, assigns that work to accountable AI departments, and records every consequential decision.

## Architecture

### Control plane
- Human owner: strategy, business risk, capital, final authority.
- Chief of Staff: priority arbitration, cross-department coordination, escalation routing, and daily operating brief.
- Department registry: mission, owner, objectives, metrics, allowed tools, forbidden actions, and escalation rules.
- Policy and authority service: deterministic checks before every tool call or external side effect.

### Execution plane
- Event intake: authenticated webhooks, scheduled triggers, and approved internal events.
- Durable task queue: idempotent tasks, priority, retries, leases, dead-letter handling.
- Department workers: specialized agents that receive scoped tasks and return structured outputs.
- Approval inbox: human decisions bound to a specific task, action, payload, approver, and expiry.
- Outcome recorder: stores action results, customer outcomes, and costs.

### Data plane
- Supabase Postgres is the operational source of truth.
- GitHub is the version-controlled source of code, prompts, department charters, policies, tests, and change history.
- Tenant data is isolated by workspace and row-level security.
- Secrets stay in Railway's secret manager and are never included in prompts or GitHub.
- Each agent receives only the minimum knowledge and data required for its task.

## Department contract

Every department definition must specify:
1. Mission and accountable human owner.
2. Three to five measurable outcomes.
3. Input event types and output schemas.
4. Approved knowledge sources and freshness rules.
5. Tool allowlist and prohibited actions.
6. Escalation triggers and response-time objective.
7. Cost budget and concurrency limit.
8. Quality and safety evaluation set.
9. Routine cadence and event subscriptions.
10. Rollback, pause, and shutdown procedure.

## Event-to-outcome lifecycle

1. Verify webhook signature or scheduler identity.
2. Normalize the event and enforce tenant identity from trusted credentials, never from untrusted payload fields.
3. Deduplicate using a workspace-scoped idempotency key.
4. Persist the event before acknowledging receipt.
5. Create one or more durable tasks.
6. Claim tasks atomically using database leases.
7. Load tenant-scoped approved knowledge and policy versions.
8. Produce a structured proposal.
9. Run deterministic policy, authority, and quality checks.
10. Execute allowed internal actions or request human approval.
11. Persist result, audit record, token/cost usage, and business outcome.
12. Retry transient failures with bounded exponential backoff; route exhausted or poison tasks to dead letter.
13. Feed verified outcomes and human feedback into the evaluation pipeline.

## Chief of Staff operating cadence

- Every 5 minutes: inspect queue health, expired leases, urgent escalations, and integration failures.
- Hourly: summarize department throughput, conversion signals, customer-risk items, and cost anomalies.
- Daily: publish a scorecard with target vs actual, blockers, decisions required, and next experiments.
- Weekly: review experiment results, quality regressions, customer feedback, unit economics, and proposed changes.

These are target routines. They require a deployed scheduler and workers before they run.

## Experiment discipline

Every experiment needs a hypothesis, baseline, primary metric, guardrail metrics, sample-size plan, time window, owner, and rollback condition. Change one meaningful variable at a time where possible. Do not infer lift from tiny samples. Never optimize revenue by weakening consent, truthfulness, customer safety, or financial controls.

## Autonomy ladder

- A0 Observe: classify and summarize only.
- A1 Recommend: propose actions and drafts.
- A2 Execute reversible internal work: create tasks, update internal statuses, prepare reports.
- A3 Execute approved external actions: only for individually enabled action types after platform permission, consent, reliability, and quality gates.
- A4 High-impact authority: financial, legal, policy, privacy deletion, security, and permission changes remain human-controlled.

Autonomy is assigned per action, tenant, and channel, not globally to an agent. A promotion requires a reviewed evaluation window, no critical safety failures, tested rollback, and explicit human approval.

## Scorecard

North-star: incremental gross profit from agent-assisted workflows, not raw message volume.

Required dimensions:
- Revenue: qualified leads, conversion, revenue attribution, average order value, repeat purchase.
- Customer: response latency, resolution time, satisfaction, reopen rate, complaint rate.
- Quality: factual accuracy, policy compliance, escalation precision, reviewer acceptance.
- Safety: unauthorized actions, opt-out violations, privacy incidents, unsupported claims.
- Operations: task success, retries, queue age, integration uptime, dead-letter volume.
- Economics: model cost, infrastructure cost, cost per resolved case, contribution margin.

Report denominators and sample sizes. Segment by tenant, channel, department, campaign, and experiment. Keep zero-tolerance safety metrics separate from commercial optimization.

## Learning loop

Human feedback is stored with the original output, corrected output, reason, reviewer, applicable tenant, policy version, and a test case. The agent may suggest prompt, skill, or routine changes. A proposal must pass automated regression tests and human review before becoming active. No agent may grant itself more authority or deploy a change to safety controls.

## Failure containment

- Every task is idempotent and has bounded retries.
- External side effects use an outbox/delivery record and provider idempotency where supported.
- Workers use leases to recover after crashes.
- Poison tasks go to dead letter and page a human.
- A workspace, department, channel, or action type can be paused independently.
- Critical policy or security incident disables the affected action class until reviewed.
- No silent fallback from failed verification to execution.

## Production gates

Do not enable production automation until:
- Authenticated workspace resolution is implemented server-side.
- RLS and service-role boundaries are reviewed and tested.
- Webhook signatures, replay protection, and rate limits are implemented.
- Queue workers and retries are deployed and observed.
- Audit records cover all external actions.
- Approval records are action- and request-bound, expiring, and non-reusable.
- Platform permissions and consent are verified for each tenant/channel.
- Monitoring, alerting, backups, incident response, and rollback are tested.
- A human-reviewed pilot establishes quality and unit economics.
