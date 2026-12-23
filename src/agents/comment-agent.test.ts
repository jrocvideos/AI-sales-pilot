import { describe, expect, it } from "vitest";
import { detectEscalation } from "./sales-agent.js";

describe("comment agent guardrails", () => {
  it("routes sensitive complaints to a human", () => {
    expect(detectEscalation("Your product injured me and I will sue").required).toBe(true);
  });

  it("recognizes opt-out language", () => {
    expect(detectEscalation("Do not message me again").required).toBe(true);
  });

  it("allows ordinary praise to proceed to drafting", () => {
    expect(detectEscalation("Love this product!").required).toBe(false);
  });
});
