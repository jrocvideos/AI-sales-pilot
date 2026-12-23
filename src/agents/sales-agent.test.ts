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
});
