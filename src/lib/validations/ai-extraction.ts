import { z } from "zod";

/** Gemini often returns amounts/scores as strings — coerce safely. */
function coerceNullableNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[,₹$€£\s]/g, "").trim();
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

const nullableNumber = z.preprocess(
  coerceNullableNumber,
  z.number().finite().nullable(),
);

const confidenceScore = z.preprocess((value) => {
  const n = coerceNullableNumber(value);
  if (n == null) return 0;
  if (n > 1 && n <= 100) return n / 100;
  return n;
}, z.number().min(0).max(1));

export const aiExtractionSchema = z.object({
  transaction_status: z.string().nullable().optional().default(null),
  amount: nullableNumber.optional().default(null),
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
  confidence_score: confidenceScore.default(0),
  missing_fields: z.array(z.string()).default([]),
  warnings: z.array(z.string()).default([]),
});

export type AiExtractionResult = z.infer<typeof aiExtractionSchema>;
