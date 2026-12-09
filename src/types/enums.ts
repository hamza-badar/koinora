export const USER_ROLES = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ACCOUNT_STATUSES = ["ACTIVE", "SUSPENDED", "DELETED"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const AGREEMENT_STATUSES = [
  "AWAITING_ACCEPTANCE",
  "ACTIVE",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
  "DISPUTED",
] as const;
export type AgreementStatus = (typeof AGREEMENT_STATUSES)[number];

export const INTEREST_TYPES = ["NONE", "FIXED_AMOUNT", "PERCENTAGE"] as const;
export type InterestType = (typeof INTEREST_TYPES)[number];

export const REPAYMENT_FREQUENCIES = [
  "ONE_TIME",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "QUARTERLY",
  "FLEXIBLE",
] as const;
export type RepaymentFrequency = (typeof REPAYMENT_FREQUENCIES)[number];

export const TRANSACTION_TYPES = [
  "INITIAL_LENDING",
  "REPAYMENT",
  "ADDITIONAL_LENDING",
  "INTEREST_PAYMENT",
  "REFUND",
  "ADJUSTMENT",
] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const PAYMENT_METHODS = [
  "UPI",
  "BANK_TRANSFER",
  "IMPS",
  "NEFT",
  "RTGS",
  "CASH",
  "OTHER",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const APPROVAL_STATUSES = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "REJECTED",
] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "AGREEMENT_INVITATION",
  "AGREEMENT_ACCEPTED",
  "AGREEMENT_DECLINED",
  "REPAYMENT_SUBMITTED",
  "TRANSACTION_APPROVED",
  "TRANSACTION_REJECTED",
  "ADDITIONAL_LENDING",
  "AGREEMENT_COMPLETED",
  "AGREEMENT_CANCELLED",
  "AGREEMENT_UPDATED",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];
