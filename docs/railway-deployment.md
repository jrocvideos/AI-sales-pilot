# Railway deployment checklist

This service is a development MVP and is not yet ready for public production use.

## Before deployment
- [ ] Confirm repository is private or remove any sensitive information from its history.
- [ ] Configure a Railway service from the development branch for preview only.
- [ ] Set `NODE_ENV=production`.
- [ ] Set `OPENAI_API_KEY` as a Railway secret. Never put it in GitHub or a browser bundle.
- [ ] Set `OPENAI_MODEL` to a model available to the API account.
- [ ] Keep `PUBLISHING_ENABLED=false`.
- [ ] Do not expose the API publicly until authentication, tenant authorization, request quotas, and abuse controls are implemented.
- [ ] Confirm logs do not contain customer message bodies or secrets.
- [ ] Configure health checks against `/health`.

## Current limitation
The current API does not yet authenticate callers or resolve a workspace from a trusted session. Knowledge is passed in the request body for development. Do not use this endpoint with real customer data or as an unrestricted public endpoint.

## Next deployment gate
Complete authenticated Supabase integration, tenant-scoped knowledge retrieval, persistent audit records, rate limiting, and end-to-end tests before a customer-facing pilot.
