export type AgentAction =
  | "draft_reply"
  | "send_reply"
  | "publish_comment"
  | "send_marketing"
  | "issue_refund"
  | "offer_discount"
  | "change_price"
  | "change_policy"
  | "delete_customer_data"
  | "access_secret"
  | "read_approved_knowledge"
  | "escalate_to_human";

export type AuthorityContext = {
  customerOptedOut?: boolean;
  humanApproval?: boolean;
  channelPermissionVerified?: boolean;
  customerConsentVerified?: boolean;
  approvedOfferId?: string;
};

export type AuthorityDecision = {
  allowed: boolean;
  requiresHuman: boolean;
  reason: string;
};

const humanOnlyActions = new Set<AgentAction>([
  "issue_refund",
  "offer_discount",
  "change_price",
  "change_policy",
  "delete_customer_data",
  "access_secret"
]);

export function evaluateAuthority(
  action: AgentAction,
  context: AuthorityContext = {}
): AuthorityDecision {
  if (action === "send_marketing" && context.customerOptedOut) {
    return {
      allowed: false,
      requiresHuman: false,
      reason: "Blocked: customer opt-out suppresses marketing contact."
    };
  }

  if (humanOnlyActions.has(action)) {
    return context.humanApproval
      ? { allowed: true, requiresHuman: false, reason: "Explicit human approval recorded." }
      : { allowed: false, requiresHuman: true, reason: "Action is outside autonomous agent authority." };
  }

  if (action === "send_reply" || action === "publish_comment" || action === "send_marketing") {
    if (!context.channelPermissionVerified) {
      return { allowed: false, requiresHuman: true, reason: "Channel permission and account eligibility must be verified before external publishing." };
    }
    if (action === "send_marketing" && !context.customerConsentVerified) {
      return { allowed: false, requiresHuman: true, reason: "Verified customer consent is required before marketing contact." };
    }
    return { allowed: true, requiresHuman: false, reason: "Required channel and consent checks passed." };
  }

  return { allowed: true, requiresHuman: false, reason: "Permitted internal or draft-only action." };
}
