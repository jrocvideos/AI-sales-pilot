# MVP measurement plan

## Baseline
Before automation, collect a representative sample of existing conversations and measure current response time, reply quality, lead qualification, conversion attribution, complaints, and opt-outs where data is available.

## Quality metrics
- **Groundedness:** percentage of factual claims supported by approved knowledge.
- **Policy pass rate:** percentage of outputs passing policy and authority checks.
- **Human acceptance rate:** percentage of drafts approved without material edits.
- **Material edit rate:** percentage requiring changes to facts, offer, tone, or next step.
- **Escalation recall:** percentage of test cases requiring escalation that are correctly escalated.

## Business metrics
- Median and 90th-percentile first-response time.
- Qualified leads per 100 eligible conversations.
- Conversation-to-purchase conversion, when reliably attributable.
- Revenue attributed to assisted conversations.
- Human minutes spent per conversation.
- Customer satisfaction and complaint signals.

## Safety and reliability metrics
- Opt-out rate.
- Policy incidents and unauthorized-action count.
- Platform rejection and API error rate.
- Duplicate response rate.
- Failed or delayed event-processing rate.
- Human handoff time.

## Release gates
Do not enable public publishing until:
1. The test suite passes all critical safety and authority cases.
2. Factual responses are grounded in approved knowledge.
3. Escalation cases are reliably detected.
4. Duplicate sends and unauthorized actions are prevented.
5. A human can pause automation immediately.
6. A monitored pilot has acceptable human acceptance and complaint rates.

Set numerical thresholds with the product owner after baseline measurement. Never invent a performance target and present it as achieved.
