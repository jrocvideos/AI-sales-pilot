import { describe, expect, it } from "vitest";
import { evaluateAuthority } from "./authority-guard.js";

describe("agent authority guard", () => {
  it("allows drafting without external side effects", () => {
    expect(evaluateAuthority("draft_reply").allowed).toBe(true);
  });

  it("blocks refunds unless a human approval is recorded", () => {
    expect(evaluateAuthority("issue_refund").allowed).toBe(false);
    expect(evaluateAuthority("issue_refund", { humanApproval: true }).allowed).toBe(true);
  });

  it("blocks publishing until channel permissions are verified", () => {
    expect(evaluateAuthority("publish_comment").allowed).toBe(false);
    expect(evaluateAuthority("publish_comment", { channelPermissionVerified: true }).allowed).toBe(true);
  });

  it("blocks marketing to opted-out customers even if consent is otherwise present", () => {
    const result = evaluateAuthority("send_marketing", {
      customerOptedOut: true,
      customerConsentVerified: true,
      channelPermissionVerified: true
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("opt-out");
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
