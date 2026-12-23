import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.cwd(), "training/scenarios.jsonl");
const rows = readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line));

describe("training scenario library", () => {
  it("contains exactly 3100 scenarios in the requested groups", () => {
    expect(rows).toHaveLength(3100);
    expect(rows.filter((row) => row.type === "positive_comment")).toHaveLength(1000);
    expect(rows.filter((row) => row.type === "negative_comment")).toHaveLength(1000);
    expect(rows.filter((row) => row.type === "closing_procedure")).toHaveLength(1100);
  });

  it("marks every negative scenario as having no refund authority", () => {
    const negatives = rows.filter((row) => row.type === "negative_comment");
    expect(negatives.every((row) => row.refund_authority === "none")).toBe(true);
  });

  it("assigns unique scenario IDs", () => {
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
  });
});
