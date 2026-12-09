import { z } from "zod";
import { PAYMENT_METHODS, TRANSACTION_TYPES } from "@/types/enums";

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
  transaction_reference: z.string().trim().max(120).optional().nullable(),
  utr_number: z.string().trim().max(120).optional().nullable(),
  sender_name: z.string().trim().max(120).optional().nullable(),
  receiver_name: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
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
