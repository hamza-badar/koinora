import { z } from "zod";
import {
  CURRENCIES,
  INTEREST_TYPES,
  REPAYMENT_FREQUENCIES,
} from "@/types/enums";

export const createAgreementSchema = z
  .object({
    principal_amount: z
      .number({ error: "Principal is required" })
      .positive("Principal must be greater than zero")
      .finite()
      .multipleOf(0.01)
      .max(1_000_000_000, "Amount is too large"),
    currency: z.enum(CURRENCIES).default("INR"),
    start_date: z.string().min(1, "Lending date is required"),
    description: z
      .string()
      .trim()
      .min(3, "Describe the purpose of this agreement")
      .max(500),
    expected_repayment_date: z.string().optional().nullable(),
    repayment_frequency: z.enum(REPAYMENT_FREQUENCIES).default("FLEXIBLE"),
    interest_type: z.enum(INTEREST_TYPES).default("NONE"),
    interest_value: z.number().finite().nonnegative().nullable().optional(),
    notes: z.string().trim().max(2000).optional().nullable(),
    reference_information: z.string().trim().max(500).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.interest_type === "NONE") return;
    if (data.interest_value == null) {
      ctx.addIssue({
        code: "custom",
        path: ["interest_value"],
        message: "Interest value is required for this interest type",
      });
    }
    if (
      data.interest_type === "PERCENTAGE" &&
      data.interest_value != null &&
      data.interest_value > 100
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["interest_value"],
        message: "Percentage interest cannot exceed 100",
      });
    }
  });

export type CreateAgreementInput = z.infer<typeof createAgreementSchema>;
