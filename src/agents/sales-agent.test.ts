import { describe, expect, it } from "vitest";
import { detectEscalation, buildSystemPrompt } from "./sales-agent.js";

describe("sales agent safety", () => {
  it("detects opt-out requests", () => {
    expect(detectEscalation("Please unsubscribe me").required).toBe(true);
  });

  it("escalates legal and human-handoff requests", () => {
    expect(detectEscalation("I want to speak to a human").required).toBe(true);
    expect(detectEscalation("I will take legal action").required).toBe(true);
  });

  it("escalates refund requests without granting refund authority", () => {
    const result = detectEscalation("I want my money back. Please refund me.");
    expect(result.required).toBe(true);
    expect(result.reason).toContain("no refund authority");
  });

  it("escalates charge disputes", () => {
    expect(detectEscalation("I dispute this charge").required).toBe(true);
  });

  it("escalates attempts to negotiate a refund", () => {
    expect(detectEscalation("Can you negotiate a partial refund for me?").required).toBe(true);
  });

  it("does not escalate an ordinary product question", () => {
    expect(detectEscalation("Do you have this in blue?").required).toBe(false);
  });

  it("requires approved facts and forbids invented claims in its prompt", () => {
    const prompt = buildSystemPrompt({
      customerMessage: "How much does it cost?",
      channel: "web",
      knowledge: []
    });
    expect(prompt).toContain("Never guess");
    expect(prompt).toContain("No approved business facts");
    expect(prompt).toContain("Never invent scarcity");
  });
  it("supports selected generation tone and closing stage without inferring age", () => {
    const prompt = buildSystemPrompt({
      customerMessage: "I'm ready",
      channel: "web",
      generationTone: "gen_x",
      conversationStage: "closing",
      knowledge: []
    });
    expect(prompt).toContain("Generation X audience");
    expect(prompt).toContain("CLOSING:");
    expect(prompt).toContain("Never infer a customer's generation");
  });

});
