import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import { newId } from "@/lib/firebase/ids";
import type { NotificationType } from "@/types/database";

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedAgreementId?: string | null;
  relatedTransactionId?: string | null;
};

export async function createNotification(input: CreateNotificationInput) {
  try {
    await getAdminDb()
      .collection("notifications")
      .doc(newId())
      .set({
        user_id: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        related_agreement_id: input.relatedAgreementId ?? null,
        related_transaction_id: input.relatedTransactionId ?? null,
        read_at: null,
        created_at: new Date().toISOString(),
      });
  } catch (error) {
    console.error("Failed to create notification", error);
  }
}

export async function createNotifications(inputs: CreateNotificationInput[]) {
  await Promise.all(inputs.map((input) => createNotification(input)));
}
