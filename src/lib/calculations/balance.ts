import { getLedgerDelta } from "@/lib/ledger/effects";
import {
  addMoney,
  clampMoneyNonNegative,
  compareMoney,
  fromMinorUnits,
  toMinorUnits,
} from "@/lib/utils/currency";
import type { TransactionType } from "@/types/enums";

export type ConfirmedLedgerEntry = {
  amount: number;
  transaction_type: TransactionType;
  approval_status: "CONFIRMED" | "PENDING_CONFIRMATION" | "REJECTED";
};

export function computeBalancesFromLedger(
  entries: ConfirmedLedgerEntry[],
  startingRemaining = 0,
  startingPaid = 0,
  startingTotalPayable = 0,
) {
  let remaining = startingRemaining;
  let paid = startingPaid;
  let totalPayable = startingTotalPayable;

  for (const entry of entries) {
    if (entry.approval_status !== "CONFIRMED") continue;
    const delta = getLedgerDelta(entry.transaction_type, entry.amount);
    remaining = addMoney(remaining, delta.remainingDelta);
    paid = addMoney(paid, delta.paidDelta);
    totalPayable = addMoney(totalPayable, delta.totalPayableDelta);
  }

  remaining = clampMoneyNonNegative(remaining);
  paid = clampMoneyNonNegative(paid);

  return {
    remaining_balance: remaining,
    confirmed_paid: paid,
    total_payable: totalPayable,
  };
}

export function computeProgressPercent(
  confirmedPaid: number,
  totalPayable: number,
): number {
  if (compareMoney(totalPayable, 0) <= 0) return 0;
  const pct =
    (toMinorUnits(confirmedPaid) / toMinorUnits(totalPayable)) * 100;
  return Math.min(100, Math.max(0, Math.round(pct * 100) / 100));
}

export function canCompleteAgreement(remainingBalance: number): boolean {
  return toMinorUnits(remainingBalance) <= 0;
}

export function fromMinorUnitsSafe(minor: number) {
  return fromMinorUnits(minor);
}
