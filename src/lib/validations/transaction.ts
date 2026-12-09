import { z } from "zod";
import { PAYMENT_METHODS, TRANSACTION_TYPES } from "@/types/enums";

const nullableString = (max: number) =>
  z.string().trim().max(max).optional().nullable();

const coerceOptionalNumber = z.preprocess((value) => {
  if (value == null || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") {
    const cleaned = value.replace(/[,₹$€£\s]/g, "").trim();
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}, z.number().finite().nullable().optional());

export const extractionSnapshotSchema = z
  .object({
    transaction_status: z.string().nullable().optional(),
    amount: coerceOptionalNumber,
    currency: z.string().nullable().optional(),
    transaction_date: z.string().nullable().optional(),
    transaction_time: z.string().nullable().optional(),
    transaction_id: z.string().nullable().optional(),
    utr_number: z.string().nullable().optional(),
    payment_method: z.string().nullable().optional(),
    sender_name: z.string().nullable().optional(),
    receiver_name: z.string().nullable().optional(),
    sender_account_masked: z.string().nullable().optional(),
    receiver_account_masked: z.string().nullable().optional(),
    bank_name: z.string().nullable().optional(),
    upi_id: z.string().nullable().optional(),
    reference_number: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    confidence_score: coerceOptionalNumber,
    missing_fields: z.array(z.string()).optional(),
    warnings: z.array(z.string()).optional(),
  })
  .optional()
  .nullable();

export const createTransactionSchema = z.object({
  agreement_id: z.string().uuid(),
  amount: z
    .number()
    .positive("Amount must be greater than zero")
    .finite()
    .multipleOf(0.01)
    .max(1_000_000_000),
  transaction_date: z.string().min(1),
  transaction_type: z.enum(TRANSACTION_TYPES),
  payment_method: z.enum(PAYMENT_METHODS),
  transaction_reference: nullableString(120),
  utr_number: nullableString(120),
  sender_name: nullableString(120),
  receiver_name: nullableString(120),
  sender_account_masked: nullableString(120),
  receiver_account_masked: nullableString(120),
  bank_name: nullableString(120),
  upi_id: nullableString(120),
  external_transaction_id: nullableString(120),
  receipt_status: nullableString(80),
  description: nullableString(2000),
  extraction_snapshot: extractionSnapshotSchema,
  idempotency_key: z.string().trim().min(8).max(128),
  rejection_reason: z.string().optional(),
});

export const approveTransactionSchema = z.object({
  transaction_id: z.string().uuid(),
  idempotency_key: z.string().trim().min(8).max(128),
});

export const rejectTransactionSchema = z.object({
  transaction_id: z.string().uuid(),
  reason: z.string().trim().min(3).max(500),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
