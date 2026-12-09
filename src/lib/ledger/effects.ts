import type { TransactionType } from "@/types/enums";
import { fromMinorUnits, toMinorUnits } from "@/lib/utils/currency";

export type LedgerDelta = {
  /** Change applied to remaining_balance */
  remainingDelta: number;
  /** Change applied to confirmed_paid */
  paidDelta: number;
  /** Change applied to total_payable (e.g. additional lending) */
  totalPayableDelta: number;
};

/**
 * Canonical ledger effects for confirmed transactions.
 * ADJUSTMENT: positive amount increases remaining; negative decreases remaining.
 */
export function getLedgerDelta(
  transactionType: TransactionType,
  amount: number,
): LedgerDelta {
  const minor = toMinorUnits(amount);

  switch (transactionType) {
    case "INITIAL_LENDING":
    case "ADDITIONAL_LENDING":
      return {
        remainingDelta: fromMinorUnits(minor),
        paidDelta: 0,
        totalPayableDelta: fromMinorUnits(minor),
      };
    case "REPAYMENT":
    case "INTEREST_PAYMENT":
      return {
        remainingDelta: fromMinorUnits(-minor),
        paidDelta: fromMinorUnits(minor),
        totalPayableDelta: 0,
      };
    case "REFUND":
      return {
        remainingDelta: fromMinorUnits(minor),
        paidDelta: fromMinorUnits(-minor),
        totalPayableDelta: 0,
      };
    case "ADJUSTMENT":
      return {
        remainingDelta: fromMinorUnits(minor),
        paidDelta: 0,
        totalPayableDelta: fromMinorUnits(minor),
      };
    default: {
      const _exhaustive: never = transactionType;
      throw new Error(`Unknown transaction type: ${_exhaustive}`);
    }
  }
}
