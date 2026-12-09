import "server-only";

import { getGeminiClient, getGeminiModel } from "@/lib/gemini/client";
import {
  aiExtractionSchema,
  type AiExtractionResult,
} from "@/lib/validations/ai-extraction";

const EXTRACTION_PROMPT = `You are a financial transaction screenshot extraction assistant.

Analyze the provided image and extract all transaction information that is explicitly visible.

Return valid structured JSON with these fields:

{
  "transaction_status": null,
  "amount": null,
  "currency": null,
  "transaction_date": null,
  "transaction_time": null,
  "transaction_id": null,
  "utr_number": null,
  "payment_method": null,
  "sender_name": null,
  "receiver_name": null,
  "sender_account_masked": null,
  "receiver_account_masked": null,
  "bank_name": null,
  "upi_id": null,
  "reference_number": null,
  "description": null,
  "confidence_score": 0,
  "missing_fields": [],
  "warnings": []
}

Rules:

1. Never invent missing information.
2. Use null for unavailable values.
3. Distinguish the actual transaction date from the screenshot date.
4. Extract exact transaction amounts.
5. Normalize date/time values.
6. Do not assume a transaction succeeded.
7. Flag pending, failed, reversed, or processing transactions.
8. Never assume sender and receiver identities.
9. Do not guess missing UTR numbers.
10. Return a confidence score between 0 and 1.
11. Include warnings for ambiguous information.
12. Return ONLY JSON — no markdown fences.`;

export type ExtractionInput = {
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  base64Data: string;
};

export async function extractTransactionFromScreenshot(
  input: ExtractionInput,
): Promise<{
  result: AiExtractionResult;
  model: string;
  durationMs: number;
}> {
  const started = Date.now();
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          { text: EXTRACTION_PROMPT },
          {
            inlineData: {
              mimeType: input.mimeType,
              data: input.base64Data,
            },
          },
        ],
      },
    ],
    config: {
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  });

  const text = response.text?.trim() ?? "";
  if (!text) {
    throw new Error("Gemini returned an empty extraction response");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Attempt to strip accidental markdown fences
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    parsed = JSON.parse(cleaned);
  }

  const result = aiExtractionSchema.parse(parsed);
  return {
    result,
    model,
    durationMs: Date.now() - started,
  };
}
