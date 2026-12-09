import { describe, expect, it } from "vitest";
import {
  computeInterestAmount,
  computeTotalPayable,
} from "@/lib/calculations/interest";

describe("interest calculations", () => {
  it("returns principal when interest is NONE", () => {
    expect(computeTotalPayable(100000, "NONE", null)).toBe(100000);
    expect(computeInterestAmount(100000, "NONE", null)).toBe(0);
  });

  it("adds fixed interest", () => {
    expect(computeTotalPayable(100000, "FIXED_AMOUNT", 2500.5)).toBe(102500.5);
  });

  it("computes percentage interest with cent rounding", () => {
    expect(computeInterestAmount(100000, "PERCENTAGE", 10)).toBe(10000);
    expect(computeTotalPayable(999.99, "PERCENTAGE", 10)).toBe(1099.99);
  });
});
