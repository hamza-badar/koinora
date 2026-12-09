import type { InterestType } from "@/types/enums";
import { addMoney, fromMinorUnits, toMinorUnits } from "@/lib/utils/currency";

export function computeInterestAmount(
  principal: number,
  interestType: InterestType,
  interestValue: number | null | undefined,
): number {
  if (interestType === "NONE" || interestValue == null) {
    return 0;
  }

  if (interestType === "FIXED_AMOUNT") {
    if (interestValue < 0) {
      throw new Error("Fixed interest cannot be negative");
    }
    return fromMinorUnits(toMinorUnits(interestValue));
  }

  if (interestType === "PERCENTAGE") {
    if (interestValue < 0) {
      throw new Error("Percentage interest cannot be negative");
    }
    const interestMinor = Math.round(
      (toMinorUnits(principal) * interestValue) / 100,
    );
    return fromMinorUnits(interestMinor);
  }

  throw new Error(`Unsupported interest type: ${interestType}`);
}

export function computeTotalPayable(
  principal: number,
  interestType: InterestType,
  interestValue: number | null | undefined,
): number {
  if (principal < 0) {
    throw new Error("Principal cannot be negative");
  }
  const interest = computeInterestAmount(principal, interestType, interestValue);
  return addMoney(principal, interest);
}
