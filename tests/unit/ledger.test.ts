import { describe, expect, it } from "vitest";
import { computeBalancesFromLedger, computeProgressPercent } from "@/lib/calculations/balance";
import { getLedgerDelta } from "@/lib/ledger/effects";
import { assertTransition, canTransition } from "@/lib/ledger/state-machine";

describe("ledger effects", () => {
  it("maps repayment to negative remaining and positive paid", () => {
    expect(getLedgerDelta("REPAYMENT", 5000)).toEqual({
      remainingDelta: -5000,
      paidDelta: 5000,
      totalPayableDelta: 0,
    });
  });

  it("maps additional lending to remaining and total payable", () => {
    expect(getLedgerDelta("ADDITIONAL_LENDING", 2000)).toEqual({
      remainingDelta: 2000,
      paidDelta: 0,
      totalPayableDelta: 2000,
    });
  });
});

describe("balance from ledger", () => {
  it("ignores pending and rejected entries", () => {
    const result = computeBalancesFromLedger(
      [
        {
          amount: 10000,
          transaction_type: "INITIAL_LENDING",
          approval_status: "CONFIRMED",
        },
        {
          amount: 3000,
          transaction_type: "REPAYMENT",
          approval_status: "PENDING_CONFIRMATION",
        },
        {
          amount: 2000,
          transaction_type: "REPAYMENT",
          approval_status: "CONFIRMED",
        },
      ],
      0,
      0,
      0,
    );

    expect(result.remaining_balance).toBe(8000);
    expect(result.confirmed_paid).toBe(2000);
    expect(result.total_payable).toBe(10000);
    expect(computeProgressPercent(2000, 10000)).toBe(20);
  });
});

describe("agreement state machine", () => {
  it("allows awaiting → active", () => {
    expect(canTransition("AWAITING_ACCEPTANCE", "ACTIVE")).toBe(true);
  });

  it("blocks completed → active", () => {
    expect(canTransition("COMPLETED", "ACTIVE")).toBe(false);
    expect(() => assertTransition("COMPLETED", "ACTIVE")).toThrow();
  });
});
