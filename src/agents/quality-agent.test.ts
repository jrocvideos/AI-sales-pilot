import { describe, expect, it } from "vitest";
import { evaluateDraft } from "./quality-agent.js";

const baseDraft = {
  reply: "Thanks for your question. I can help you check that.",
  intent: "question" as const,
  qualification: "not_applicable" as const,
  suggestedNextStep: "Ask for the model number.",
  escalationRequired: false,
  usedKnowledge: []
};

describe("quality evaluator", () => {
  it("passes a straightforward grounded-style draft", () => {
    expect(evaluateDraft(baseDraft, "Can you help me?").passed).toBe(true);
  });

  it("flags fabricated urgency", () => {
    const draft = { ...baseDraft, reply: "Only 2 left, last chance!" };
    expect(evaluateDraft(draft, "Is it available?").passed).toBe(false);
  });

  it("flags false claims that a DM was sent", () => {
    const draft = { ...baseDraft, reply: "I've sent you a DM." };
    expect(evaluateDraft(draft, "Can you send details?").passed).toBe(false);
  });

  it("requires an opt-out to be escalated", () => {
    expect(evaluateDraft(baseDraft, "Please unsubscribe me").passed).toBe(false);
  });
});
