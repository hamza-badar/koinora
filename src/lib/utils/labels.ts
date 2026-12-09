import type {
  AgreementStatus,
  ApprovalStatus,
  PaymentMethod,
  TransactionType,
} from "@/types/enums";

const AGREEMENT_STATUS_LABELS: Record<AgreementStatus, string> = {
  AWAITING_ACCEPTANCE: "Awaiting acceptance",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  DECLINED: "Declined",
  CANCELLED: "Cancelled",
  DISPUTED: "Disputed",
};

const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  PENDING_CONFIRMATION: "Pending confirmation",
  CONFIRMED: "Confirmed",
  REJECTED: "Rejected",
};

const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  INITIAL_LENDING: "Initial lending",
  REPAYMENT: "Repayment",
  ADDITIONAL_LENDING: "Additional lending",
  INTEREST_PAYMENT: "Interest payment",
  REFUND: "Refund",
  ADJUSTMENT: "Adjustment",
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  UPI: "UPI",
  BANK_TRANSFER: "Bank transfer",
  IMPS: "IMPS",
  NEFT: "NEFT",
  RTGS: "RTGS",
  CASH: "Cash",
  OTHER: "Other",
};

/** Turn ENUM_LIKE values into readable labels. */
export function humanizeEnum(value: string): string {
  return value
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function agreementStatusLabel(status: AgreementStatus | string): string {
  return (
    AGREEMENT_STATUS_LABELS[status as AgreementStatus] ?? humanizeEnum(status)
  );
}

export function approvalStatusLabel(status: ApprovalStatus | string): string {
  return (
    APPROVAL_STATUS_LABELS[status as ApprovalStatus] ?? humanizeEnum(status)
  );
}

export function transactionTypeLabel(type: TransactionType | string): string {
  return (
    TRANSACTION_TYPE_LABELS[type as TransactionType] ?? humanizeEnum(type)
  );
}

export function paymentMethodLabel(method: PaymentMethod | string): string {
  return (
    PAYMENT_METHOD_LABELS[method as PaymentMethod] ?? humanizeEnum(method)
  );
}

export type StatusTone = "default" | "secondary" | "success" | "warning" | "destructive";

export function agreementStatusTone(status: AgreementStatus | string): StatusTone {
  switch (status) {
    case "ACTIVE":
    case "COMPLETED":
      return "success";
    case "AWAITING_ACCEPTANCE":
    case "DISPUTED":
      return "warning";
    case "CANCELLED":
    case "DECLINED":
      return "destructive";
    default:
      return "secondary";
  }
}

export function approvalStatusTone(status: ApprovalStatus | string): StatusTone {
  switch (status) {
    case "CONFIRMED":
      return "success";
    case "PENDING_CONFIRMATION":
      return "warning";
    case "REJECTED":
      return "destructive";
    default:
      return "secondary";
  }
}
