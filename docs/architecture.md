# Initial technical architecture

## System overview

Social platform events enter through authorized webhooks or approved polling mechanisms. The API validates the event, normalizes it, stores it, and queues work. An orchestration layer selects the appropriate workflow. The workflow retrieves tenant-scoped business knowledge, classifies intent, drafts a response, applies policy checks, and either places the draft in a human review queue or publishes through an authorized platform API when that authority has been explicitly enabled.

## Logical components

- **API/webhook service:** authentication, signature verification, validation, idempotency, normalization.
- **Event queue and workers:** durable processing, retries, dead-letter handling, scheduled jobs.
- **Conversation service:** message history, conversation state, intent classification, handoff state.
- **Knowledge service:** approved facts, versioning, source provenance, effective dates, tenant isolation.
- **Sales workflow:** discovery, qualification, objection handling, offer selection, next-step recommendation.
- **Policy and authority layer:** permission checks before every external action.
- **Evaluation service:** test cases, quality scoring, regression checks, experiment tracking.
- **Admin interface:** connected channels, knowledge management, review queue, metrics, settings.
- **Audit service:** immutable or append-only records of inputs, outputs, model/prompt versions, decisions, approvals, and outcomes.

## Proposed stack

- TypeScript / Node.js service.
- Supabase Postgres and Auth; use Row Level Security for tenant isolation.
- Railway for application and worker deployment.
- GitHub for source, operating procedures, prompts, tests, and change history.
- OpenAI API for language and reasoning tasks, behind a provider abstraction where practical.

## Processing flow

1. Receive and verify a platform event.
2. Deduplicate using the platform event identifier.
3. Persist the event and conversation update.
4. Load tenant configuration, approved knowledge, and conversation context.
5. Classify intent and risk.
6. Generate a candidate reply or sales action.
7. Run grounding, policy, and authority checks.
8. Route to human approval or execute only if the relevant capability is enabled.
9. Persist the outcome and delivery status.
10. Evaluate results and capture human feedback.

## Reliability requirements

- Idempotent event handling.
- Bounded retries with backoff.
- Dead-letter queue and operator visibility.
- Per-tenant rate limits and platform-specific throttling.
- Secrets stored outside source control.
- Structured logs with sensitive data minimized.
- Data retention and deletion policies.
- Feature flags for every autonomous external action.

## Integration caveat
Platform APIs, account eligibility, app review, permissions, messaging windows, and regional availability must be verified against current official documentation before implementation. Do not assume that a feature available in one account or region is universally available.
