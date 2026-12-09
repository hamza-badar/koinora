import { NextResponse } from "next/server";

/**
 * Screenshot persistence via Firebase Storage is disabled on the free tier.
 * Gemini extract still works in-memory via /api/ai/extract — images are not stored.
 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Screenshot storage is disabled. Use Extract with Gemini to fill fields — images are not uploaded or saved.",
      code: "STORAGE_DISABLED",
    },
    { status: 501 },
  );
}
