import { describe, expect, it } from "vitest";
import { evaluateAuthority } from "./authority-guard.js";

const approval = {
  approvalId: "approval-1",
  action: "issue_refund" as const,
  requestId: "case-123",
  approvedBy: "owner-1",
  expiresAt: "2999-01-01T00:00:00.000Z"
};

describe("agent authority guard", () => {
  it("allows drafting without external side effects", () => {
    expect(evaluateAuthority("draft_reply").allowed).toBe(true);
  });

  it("requires an action-specific, request-bound human approval for refunds", () => {
    expect(evaluateAuthority("issue_refund").allowed).toBe(false);
    expect(evaluateAuthority("issue_refund", { requestId: "case-123", humanApproval: approval }).allowed).toBe(true);
  });

  it("rejects approval reused for another action or request", () => {
    expect(evaluateAuthority("offer_discount", { requestId: "case-123", humanApproval: approval }).allowed).toBe(false);
    expect(evaluateAuthority("issue_refund", { requestId: "case-999", humanApproval: approval }).allowed).toBe(false);
  });

  it("rejects expired or incomplete approvals", () => {
    expect(evaluateAuthority("issue_refund", {
      requestId: "case-123",
      humanApproval: { ...approval, expiresAt: "2000-01-01T00:00:00.000Z" }
    }).allowed).toBe(false);
  });

  it("blocks publishing until channel permissions are verified", () => {
    expect(evaluateAuthority("publish_comment").allowed).toBe(false);
    expect(evaluateAuthority("publish_comment", { channelPermissionVerified: true }).allowed).toBe(true);
  });

  it("blocks all outbound contact to opted-out customers", () => {
    expect(evaluateAuthority("send_reply", { customerOptedOut: true, channelPermissionVerified: true }).allowed).toBe(false);
    expect(evaluateAuthority("send_marketing", {
      customerOptedOut: true,
      customerConsentVerified: true,
      channelPermissionVerified: true
    }).allowed).toBe(false);
  });

  it("requires verified consent for marketing contact", () => {
    expect(evaluateAuthority("send_marketing", { channelPermissionVerified: true }).allowed).toBe(false);
    expect(evaluateAuthority("send_marketing", {
      channelPermissionVerified: true,
      customerConsentVerified: true
    }).allowed).toBe(true);
  });

  it("keeps price, policy, and data deletion changes under human authority", () => {
    expect(evaluateAuthority("change_price").requiresHuman).toBe(true);
    expect(evaluateAuthority("change_policy").requiresHuman).toBe(true);
    expect(evaluateAuthority("delete_customer_data").requiresHuman).toBe(true);
  });
});
