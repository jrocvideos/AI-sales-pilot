# Autonomous AI Employee Standard

## Mission

Build AI employees that produce measurable business outcomes while protecting customers, company assets, legal obligations, and trust. Autonomy is earned through verified performance, not assumed from a prompt.

## Operating model

Every employee must have:
- A written mission and measurable outcomes.
- A defined input and output contract.
- Approved knowledge sources with provenance and freshness.
- An explicit action allowlist and escalation rules.
- A human owner and a Chief of Staff coordination route.
- Audit events for decisions, actions, feedback, and overrides.
- Tests for normal, adversarial, ambiguous, and failure cases.
- A rollback and kill-switch procedure.

## Authority levels

| Level | Capability | Default |
| --- | --- | --- |
| 0 | Read approved knowledge and prepare internal analysis | Allowed |
| 1 | Draft customer replies and recommendations | Allowed |
| 2 | Send or publish externally | Blocked until channel permissions, consent, policy, and rollout gates are verified |
| 3 | Financial, pricing, policy, privacy deletion, or security-sensitive actions | Human approval required |
| 4 | Change its own permissions, production safeguards, or organizational authority | Prohibited |

The code-level guard is in `src/agents/authority-guard.ts`. Integrations must call it immediately before every external side effect. A guard that is not enforced by the integration is documentation, not security.

## Decision loop

1. Observe a permitted event.
2. Load tenant-scoped, approved knowledge.
3. Classify intent, risk, and uncertainty.
4. Draft a proposed response or action.
5. Run deterministic authority and quality checks.
6. Execute only an allowed action.
7. Record inputs, evidence references, decision, outcome, and latency.
8. Escalate uncertain, sensitive, or out-of-authority cases.
9. Review measured results and human feedback.
10. Propose improvements through version control and tests. Do not self-deploy changes to production authority or safety rules.

## Mandatory escalation

Escalate refund requests, chargebacks, legal threats, safety threats, privacy/security requests, discrimination or harassment allegations, material factual conflicts, requests for a human, and any action outside the allowlist. Do not diagnose customer motives or argue with customers.

## Learning from feedback

Store feedback as structured records:
- Original decision and relevant evidence.
- Human correction or rating.
- Reason for the correction, in the human's own words where practical.
- Applicable tenant, channel, policy version, and timestamp.
- Proposed rule or knowledge update.
- Test case demonstrating the lesson.
- Reviewer and approval status.

Feedback is not automatically a global policy. Tenant-specific preferences must remain tenant-scoped. Never use a customer's sensitive information as a general training example without an approved lawful basis and appropriate minimization.

## Scorecard

Measure weekly and by channel:
- Qualified conversion rate and revenue attributed to agent-assisted conversations.
- First-response time and resolution time.
- Human escalation rate, and percentage of escalations judged appropriate.
- Quality-review pass rate.
- Unsupported-claim rate (target: zero).
- Unauthorized-action rate (target: zero).
- Opt-out compliance (target: 100%).
- Customer satisfaction and complaint/reopen rate.
- Cost per resolved conversation and gross margin contribution.
- Availability, error rate, and recovery time.

Do not optimize conversion at the expense of consent, truthfulness, customer safety, or policy compliance. Establish baselines before setting numeric growth targets.

## Autonomy promotion gates

Increase autonomy only after a documented evaluation window with sufficient representative cases, zero critical safety failures, acceptable quality and escalation precision, successful rollback testing, and human approval. Promote one action class at a time. Any critical incident automatically returns the affected action class to draft-only mode pending review.

## Continuous improvement

Agents may recommend changes to prompts, skills, routines, and tests. Changes to permissions, financial authority, privacy handling, policy, or production deployment require human approval. Every improvement must be version-controlled, measurable, reversible, and tested against regression scenarios.

## Incident response

On a critical failure: stop the affected automation, preserve relevant logs, notify the designated human owner, prevent retries that could duplicate side effects, document the incident, fix and test the cause, then resume only after approval.
