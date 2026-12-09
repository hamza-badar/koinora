import type { AgreementStatus } from "@/types/enums";

const ALLOWED: Record<AgreementStatus, readonly AgreementStatus[]> = {
  AWAITING_ACCEPTANCE: ["ACTIVE", "DECLINED", "CANCELLED"],
  ACTIVE: ["COMPLETED", "CANCELLED", "DISPUTED"],
  COMPLETED: [],
  DECLINED: ["CANCELLED"],
  CANCELLED: [],
  DISPUTED: ["ACTIVE", "CANCELLED", "COMPLETED"],
};

export function canTransition(
  from: AgreementStatus,
  to: AgreementStatus,
): boolean {
  if (from === to) return false;
  return ALLOWED[from].includes(to);
}

export function assertTransition(
  from: AgreementStatus,
  to: AgreementStatus,
): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid agreement status transition: ${from} → ${to}`);
  }
}

export function getAllowedTransitions(
  from: AgreementStatus,
): readonly AgreementStatus[] {
  return ALLOWED[from];
}
