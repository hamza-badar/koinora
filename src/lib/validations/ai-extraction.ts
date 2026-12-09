import { z } from "zod";

export const aiExtractionSchema = z.object({
  transaction_status: z.string().nullable().optional().default(null),
  amount: z.number().finite().nullable().optional().default(null),
  currency: z.string().nullable().optional().default(null),
  transaction_date: z.string().nullable().optional().default(null),
  transaction_time: z.string().nullable().optional().default(null),
  transaction_id: z.string().nullable().optional().default(null),
  utr_number: z.string().nullable().optional().default(null),
  payment_method: z.string().nullable().optional().default(null),
  sender_name: z.string().nullable().optional().default(null),
  receiver_name: z.string().nullable().optional().default(null),
  sender_account_masked: z.string().nullable().optional().default(null),
  receiver_account_masked: z.string().nullable().optional().default(null),
  bank_name: z.string().nullable().optional().default(null),
  upi_id: z.string().nullable().optional().default(null),
  reference_number: z.string().nullable().optional().default(null),
  description: z.string().nullable().optional().default(null),
  confidence_score: z.number().min(0).max(1).default(0),
  missing_fields: z.array(z.string()).default([]),
  warnings: z.array(z.string()).default([]),
});

export type AiExtractionResult = z.infer<typeof aiExtractionSchema>;
