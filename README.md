# AI SalesPilot

An AI-powered social engagement and sales platform. The initial product is designed to help businesses respond to inbound social comments and conversations, qualify interested prospects, answer grounded product questions, and guide legitimate buyers toward a purchase.

## Product principles

- **Helpful before persuasive:** understand the customer's intent and provide accurate, relevant answers.
- **Grounded responses:** use approved business knowledge for products, pricing, availability, policies, and claims. If information is missing, ask or escalate rather than invent.
- **Ethical selling:** apply original sales practices inspired by negotiation, rapport, discovery, value communication, objection handling, and clear closing. Never deceive, impersonate, pressure, or fabricate urgency.
- **Human control:** begin in simulation and approval modes. Grant publishing and outreach authority only after measurable quality and compliance gates are met.
- **Platform and legal compliance:** use authorized APIs and permissions, respect messaging windows, rate limits, consent, opt-outs, and local requirements.
- **Measured improvement:** retain human feedback and its rationale; evaluate changes against conversion, quality, customer experience, and safety metrics.

## Initial capabilities

1. Ingest authorized comments and inbound messages.
2. Classify intent, sentiment, topic, and sales readiness.
3. Draft context-aware replies using approved business knowledge.
4. Qualify prospects through useful discovery questions.
5. Answer objections and recommend suitable next steps.
6. Escalate uncertainty, complaints, sensitive cases, and decisions outside authority.
7. Measure outcomes and improve through reviewed experiments.

## Planned architecture

- **Application/API:** TypeScript and Node.js.
- **Database and authentication:** Supabase (Postgres, Auth, and event capabilities as appropriate).
- **Deployment and workers:** Railway.
- **Version control and operating knowledge:** this GitHub repository.
- **AI orchestration:** model-backed agents with explicit tools, goals, evaluation, and authority boundaries.
- **Social integrations:** approved platform APIs, beginning with Instagram; TikTok support is subject to current API availability, eligibility, and permissions.

These are intended technologies, not a claim that integrations or services are already configured.

## Development stages

1. Product specification, threat model, and architecture.
2. Supabase schema, knowledge model, and audit trail.
3. Conversation simulation and reply evaluation.
4. Sales qualification and objection-handling workflows.
5. Approved social-channel integration.
6. Controlled publishing, monitoring, and continuous improvement.
7. Multi-tenant SaaS hardening and commercial rollout.

## Security

Never commit API keys, access tokens, passwords, customer exports, or production secrets. Store runtime secrets in the deployment platform's secret manager and use least-privilege credentials. Until repository visibility is changed to private, keep all committed material suitable for public viewing.

## Current status

Repository foundation in progress. No production integrations or autonomous publishing are implied by this README.
