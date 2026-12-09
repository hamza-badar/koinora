import { NextResponse } from "next/server";
import { getAdminDb, getAdminStorage } from "@/lib/firebase/admin";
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
    key: `upload:${user.uid}`,
    limit: 40,
    windowMs: 60 * 60 * 1000,
  });
  if (!limited.success) {
    return NextResponse.json({ error: "Upload rate limit exceeded" }, { status: 429 });
  }

  const form = await request.formData();
  const file = form.get("file");
  const transactionId = form.get("transaction_id");

  if (!(file instanceof File) || typeof transactionId !== "string") {
    return NextResponse.json(
      { error: "file and transaction_id are required" },
      { status: 400 },
    );
  }

  if (!ALLOWED_TYPES.has(file.type) || file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  const db = getAdminDb();
  const txSnap = await db.collection("transactions").doc(transactionId).get();
  if (!txSnap.exists || txSnap.data()?.created_by !== user.uid) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
  }

  const tx = txSnap.data()!;
  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `transaction-screenshots/${tx.agreement_id}/${transactionId}/${newId()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const bucket = getAdminStorage().bucket();
  const object = bucket.file(path);
  await object.save(bytes, {
    contentType: file.type,
    resumable: false,
    metadata: { cacheControl: "private, max-age=0" },
  });

  const attachmentId = newId();
  await db.collection("transaction_attachments").doc(attachmentId).set({
    transaction_id: transactionId,
    agreement_id: tx.agreement_id,
    storage_path: path,
    mime_type: file.type,
    file_size: file.size,
    uploaded_by: user.uid,
    created_at: new Date().toISOString(),
  });

  return NextResponse.json({
    attachment: {
      id: attachmentId,
      transaction_id: transactionId,
      storage_path: path,
      mime_type: file.type,
      file_size: file.size,
      uploaded_by: user.uid,
    },
  });
}
