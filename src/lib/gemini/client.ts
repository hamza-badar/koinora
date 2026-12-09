import "server-only";

import { GoogleGenAI } from "@google/genai";

/** Fast free-tier model for receipt extraction (less overloaded than Flash). */
export const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite";

/** Tried in order when the primary model returns 503 / high demand. */
export const GEMINI_FALLBACK_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.8-flash",
] as const;

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenAI({ apiKey });
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

/** Primary model first, then unique fallbacks. */
export function getGeminiModelCandidates() {
  const primary = getGeminiModel();
  const rest = GEMINI_FALLBACK_MODELS.filter((m) => m !== primary);
  return [primary, ...rest];
}
