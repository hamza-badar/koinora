"use server";

import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireProfile } from "@/lib/firebase/auth";

export async function markNotificationRead(id: string) {
  const profile = await requireProfile();
  const db = getAdminDb();
  const ref = db.collection("notifications").doc(id);
  const snap = await ref.get();
  if (!snap.exists || snap.data()?.user_id !== profile.id) return;
  await ref.update({ read_at: new Date().toISOString() });
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
}

export async function markAllNotificationsRead() {
  const profile = await requireProfile();
  const db = getAdminDb();
  const snap = await db
    .collection("notifications")
    .where("user_id", "==", profile.id)
    .where("read_at", "==", null)
    .get();

  const batch = db.batch();
  const now = new Date().toISOString();
  snap.docs.forEach((doc) => batch.update(doc.ref, { read_at: now }));
  if (!snap.empty) await batch.commit();

  revalidatePath("/notifications");
  revalidatePath("/dashboard");
}
