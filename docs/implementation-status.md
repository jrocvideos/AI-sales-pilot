# Implementation status

## Committed on build/mvp-core
- TypeScript/Fastify API foundation.
- Validated environment configuration.
- Sales reply drafting endpoint.
- Sales prompt with discovery, objection handling, truthful value communication, and grounding rules.
- Opt-out and sensitive-case escalation checks.
- Social comment reply drafting agent.
- Initial Supabase tenant, knowledge, conversation, message, agent-run, feedback, and audit schema with RLS policies.
- Unit tests for selected guardrails.
- Local development instructions and environment template.

## Not implemented yet
- Supabase client integration and authenticated workspace resolution.
- Authentication and authorization on API routes.
- Persisting inbound events, drafts, approvals, and feedback.
- Real Instagram or TikTok API integrations and webhook verification.
- Background queue, retries, rate limits, and scheduled routines.
- Admin dashboard and human review interface.
- End-to-end tests, CI, production deployment, monitoring, and billing.
- Fully comprehensive multilingual and jurisdiction-specific policy controls.

## Required next engineering gates
1. Install dependencies and run typecheck/build/tests in CI.
2. Review and test SQL migration in a non-production Supabase project.
3. Implement auth and tenant isolation before exposing API endpoints.
4. Load approved knowledge server-side; do not trust client-supplied facts in production.
5. Add durable event processing and audit persistence.
6. Verify current official platform API capabilities and app permissions.
7. Complete adversarial and regression tests.
8. Run a human-reviewed pilot before enabling any publishing.

The branch is a development foundation, not a production-ready autonomous sales system.
