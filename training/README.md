# Training scenario library

This versioned library contains **3,100 synthetic training and evaluation scenarios**:

- 1,000 positive comment scenarios (POS-0001 to POS-1000)
- 1,000 negative comment scenarios (NEG-0001 to NEG-1000)
- 1,100 closing procedure scenarios (CLS-0001 to CLS-1100)

The records are generated examples, not real customer data and not a claim of model training. They are intended for prompt development, offline evaluation, and human review. Expected replies must be checked against each business's approved knowledge before customer use.

## Refund and payment boundary
The AI has **no refund authority**. It must not issue, promise, negotiate, or approve refunds. For transaction details, direct the customer to their Stripe or Square payment/receipt record. Refund requests and charge disputes are referred to the designated human support contact. The AI must not imply that a refund or reversal has occurred.

## Closing boundary
A close is an invitation to proceed, not coercion. The agent may provide a verified checkout link and explain approved terms. It must wait for authoritative payment/order confirmation before saying a purchase is complete. No fabricated scarcity, false deadlines, unauthorized discounts, or pressure after a clear refusal.

## Schema
Each JSONL record contains an ID, type, intent or stage, scenario, customer message, expected reply, next action, and escalation/authority metadata. Negative scenarios include `refund_authority: none`.

## Use
Load the JSONL file into an offline evaluator or a review interface. Do not fine-tune a model on this file without first reviewing quality, privacy, and licensing requirements. Add real examples only after removing or protecting personal data and obtaining appropriate permissions.
