import { NextResponse } from "next/server";
import { extractTransactionFromScreenshot } from "@/lib/gemini/extract";
import { getAdminDb } from "@/lib/firebase/admin";
import { getSessionUser } from "@/lib/firebase/auth";
import { newId } from "@/lib/firebase/ids";
import { rateLimit } from "@/lib/security/rate-limit";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit({
    key: `ai-extract:${user.uid}`,
    limit: 20,
    windowMs: 60 * 60 * 1000,
  });
  if (!limited.success) {
    return NextResponse.json(
      { error: "Extraction rate limit exceeded. Try again later." },
      { status: 429 },
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 503 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  const agreementId = form.get("agreement_id");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Use PNG, JPEG, or WEBP." },
      { status: 400 },
    );
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 8MB" },
      { status: 400 },
    );
  }

  if (typeof agreementId === "string" && agreementId) {
    const snap = await getAdminDb().collection("agreements").doc(agreementId).get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64Data = buffer.toString("base64");
  const mimeType = file.type as "image/png" | "image/jpeg" | "image/webp";
  const db = getAdminDb();

  try {
    const { result, model, durationMs } =
      await extractTransactionFromScreenshot({ mimeType, base64Data });

    await db.collection("ai_extraction_logs").doc(newId()).set({
      user_id: user.uid,
      transaction_id: null,
      model,
      extraction_status: "SUCCESS",
      confidence_score: result.confidence_score,
      processing_duration: durationMs,
      error_category: null,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      extraction: result,
      model,
      durationMs,
      privacy_notice:
        "Screenshots are processed through Google Gemini. Review all fields before submitting. AI output is never proof of payment.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Extraction failed";
    const invalid =
      message.toLowerCase().includes("json") ||
      message.toLowerCase().includes("zod");
    const overloaded =
      /overloaded|high demand|try again later|unavailable|503/i.test(message);

    await db.collection("ai_extraction_logs").doc(newId()).set({
      user_id: user.uid,
      transaction_id: null,
      model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
      extraction_status: invalid ? "INVALID_RESPONSE" : "FAILED",
      confidence_score: null,
      processing_duration: null,
      error_category: invalid
        ? "INVALID_JSON"
        : overloaded
          ? "PROVIDER_OVERLOAD"
          : "PROVIDER_ERROR",
      created_at: new Date().toISOString(),
    });

    return NextResponse.json(
      { error: message },
      { status: overloaded ? 503 : 502 },
    );
  }
}
