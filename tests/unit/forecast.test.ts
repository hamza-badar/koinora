import { describe, expect, it } from "vitest";
import { computeRepaymentForecast } from "@/lib/calculations/forecast";

describe("repayment forecast", () => {
  it("returns insufficient history with no repayments", () => {
    const result = computeRepaymentForecast({
      outstandingBalance: 65000,
      repayments: [],
    });
    expect(result.insufficientHistory).toBe(true);
    expect(result.scenarios).toHaveLength(0);
    expect(result.confidence).toBe("NONE");
  });

  it("produces three scenarios with history", () => {
    const result = computeRepaymentForecast({
      outstandingBalance: 65000,
      asOf: new Date("2026-03-01"),
      repayments: [
        { amount: 8000, date: "2025-10-01" },
        { amount: 8000, date: "2025-11-01" },
        { amount: 9000, date: "2025-12-01" },
        { amount: 7000, date: "2026-01-01" },
      ],
    });

    expect(result.scenarios).toHaveLength(3);
    expect(result.scenarios.map((s) => s.label)).toEqual([
      "CONSERVATIVE",
      "EXPECTED",
      "OPTIMISTIC",
    ]);
    expect(result.disclaimer).toContain("not guaranteed");
    const expected = result.scenarios.find((s) => s.label === "EXPECTED");
    expect(expected?.days).toBeGreaterThan(0);
  });
});
