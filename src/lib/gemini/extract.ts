import "server-only";

import {
  getGeminiClient,
  getGeminiModelCandidates,
} from "@/lib/gemini/client";
import {
  aiExtractionSchema,
  type AiExtractionResult,
} from "@/lib/validations/ai-extraction";

const EXTRACTION_PROMPT = `You are a financial transaction screenshot extraction assistant for Indian UPI payment receipts.

Screenshots are typically from Google Pay, PhonePe, Paytm, BHIM, or bank UPI apps. Receipts often look like:

Google Pay:
- Large amount near the top (e.g. ₹800)
- Status like "Completed" with a green check
- Date/time under status (e.g. "6 Dec 2026, 12:08pm")
- "UPI transaction ID" (numeric)
- "To" / "From" names and masked VPA (e.g. ••••ar05@oksbi)
- Optional "Google transaction ID"
- Bank name near account chip (e.g. State Bank of India)

PhonePe:
- Header "Transaction Successful" + timestamp
- "Paid to" merchant/person name + UPI ID + amount
- "PhonePe Transaction ID"
- "Debited from" bank/account lines
- "UTR" number (important settlement reference)

Extract only what is explicitly visible. Return valid JSON:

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

Field mapping rules:
1. amount: numeric only (800 not "₹800"). currency: "INR" when ₹ / Rs / INR is shown.
2. transaction_date: YYYY-MM-DD. transaction_time: HH:mm 24-hour if possible.
3. utr_number: value labeled UTR / UTR Number only. Do not put UPI txn IDs here.
4. transaction_id: UPI transaction ID, PhonePe Transaction ID, or Google transaction ID (prefer UPI / PhonePe ID when both exist; put the other in reference_number or warnings).
5. reference_number: any secondary id (Google transaction ID, order id) not used as transaction_id/utr_number.
6. payment_method: "UPI" for Google Pay / PhonePe / BHIM / Paytm UPI receipts unless another method is clearly shown.
7. receiver_name: "To" / "Paid to" name. sender_name: "From" / payer name when shown.
8. upi_id: clearest VPA shown for the counterparty (e.g. Q787497502@ybl). Keep masking if the screenshot is masked.
9. sender_account_masked / receiver_account_masked: masked account or VPA fragments as printed.
10. bank_name: bank shown on the debiting account (e.g. State Bank of India).
11. transaction_status: Completed / Successful / Failed / Pending / etc. as printed. Never invent success.
12. description: short factual summary from visible labels only (e.g. "UPI payment to Shanu Sirohi general Store").
13. Never invent missing values — use null. confidence_score 0–1. List missing_fields and warnings.
14. Return ONLY JSON — no markdown fences.`;

export type ExtractionInput = {
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  base64Data: string;
};

function isTransientGeminiError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error ?? "");
  return /503|UNAVAILABLE|high demand|try again later|resource.?exhausted|429|overloaded/i.test(
    message,
  );
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateOnce(
  ai: ReturnType<typeof getGeminiClient>,
  model: string,
  input: ExtractionInput,
) {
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
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    parsed = JSON.parse(cleaned);
  }

  return aiExtractionSchema.parse(parsed);
}

export async function extractTransactionFromScreenshot(
  input: ExtractionInput,
): Promise<{
  result: AiExtractionResult;
  model: string;
  durationMs: number;
}> {
  const started = Date.now();
  const ai = getGeminiClient();
  const models = getGeminiModelCandidates();
  let lastError: unknown;

  for (const model of models) {
    // One quick retry per model on transient overload
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await generateOnce(ai, model, input);
        return {
          result,
          model,
          durationMs: Date.now() - started,
        };
      } catch (error) {
        lastError = error;
        if (attempt < 2 && isTransientGeminiError(error)) {
          await sleep(400 * attempt);
          continue;
        }
        // Try next model on overload / not found
        if (
          isTransientGeminiError(error) ||
          /not found|NOT_FOUND|invalid model/i.test(
            error instanceof Error ? error.message : String(error),
          )
        ) {
          break;
        }
        throw error instanceof Error
          ? error
          : new Error("Gemini extraction failed");
      }
    }
  }

  if (isTransientGeminiError(lastError)) {
    throw new Error(
      "All Gemini free models are temporarily overloaded. Wait a minute and try Extract again — or set GEMINI_MODEL=gemini-3.1-flash-lite in .env.local.",
    );
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Gemini extraction failed");
}
