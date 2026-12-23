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

export type HumanApproval = {
  approvalId: string;
  action: AgentAction;
  requestId: string;
  approvedBy: string;
  expiresAt: string;
};

export type AuthorityContext = {
  requestId?: string;
  customerOptedOut?: boolean;
  humanApproval?: HumanApproval;
  channelPermissionVerified?: boolean;
  customerConsentVerified?: boolean;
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

function approvalMatches(action: AgentAction, context: AuthorityContext): boolean {
  const approval = context.humanApproval;
  if (!approval || !context.requestId) return false;
  if (!approval.approvalId.trim() || !approval.approvedBy.trim()) return false;
  if (approval.action !== action || approval.requestId !== context.requestId) return false;
  const expiresAt = Date.parse(approval.expiresAt);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

export function evaluateAuthority(
  action: AgentAction,
  context: AuthorityContext = {}
): AuthorityDecision {
  if ((action === "send_marketing" || action === "send_reply") && context.customerOptedOut) {
    return {
      allowed: false,
      requiresHuman: false,
      reason: "Blocked: customer opt-out suppresses outbound contact."
    };
  }

  if (humanOnlyActions.has(action)) {
    return approvalMatches(action, context)
      ? { allowed: true, requiresHuman: false, reason: "Action-specific, request-bound human approval is valid." }
      : { allowed: false, requiresHuman: true, reason: "A current human approval bound to this exact action and request is required." };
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
