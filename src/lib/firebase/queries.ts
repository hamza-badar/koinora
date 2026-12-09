import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import type {
  AiExtractionLog,
  AuditLog,
  LendingAgreement,
  Notification,
  Profile,
  Transaction,
} from "@/types/database";

export async function getAgreementsForUser(userId: string) {
  const db = getAdminDb();
  const [asLender, asBorrower] = await Promise.all([
    db.collection("agreements").where("lender_id", "==", userId).get(),
    db.collection("agreements").where("borrower_id", "==", userId).get(),
  ]);
  const map = new Map<string, LendingAgreement>();
  for (const doc of [...asLender.docs, ...asBorrower.docs]) {
    map.set(doc.id, { id: doc.id, ...(doc.data() as Omit<LendingAgreement, "id">) });
  }
  return [...map.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function getAgreementForParticipant(
  agreementId: string,
  userId: string,
) {
  const snap = await getAdminDb().collection("agreements").doc(agreementId).get();
  if (!snap.exists) return null;
  const agreement = {
    id: snap.id,
    ...(snap.data() as Omit<LendingAgreement, "id">),
  };
  if (agreement.lender_id !== userId && agreement.borrower_id !== userId) {
    return null;
  }
  return agreement;
}

export async function getProfileById(userId: string) {
  const snap = await getAdminDb().collection("profiles").doc(userId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...(snap.data() as Omit<Profile, "id">) };
}

export async function getTransactionsForAgreement(agreementId: string) {
  const snap = await getAdminDb()
    .collection("transactions")
    .where("agreement_id", "==", agreementId)
    .get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Transaction, "id">) }))
    .sort((a, b) => a.transaction_date.localeCompare(b.transaction_date));
}

export async function getTransactionById(transactionId: string) {
  const snap = await getAdminDb()
    .collection("transactions")
    .doc(transactionId)
    .get();
  if (!snap.exists) return null;
  return { id: snap.id, ...(snap.data() as Omit<Transaction, "id">) };
}

export async function getUnreadNotificationCount(userId: string) {
  const snap = await getAdminDb()
    .collection("notifications")
    .where("user_id", "==", userId)
    .where("read_at", "==", null)
    .count()
    .get();
  return snap.data().count;
}

export async function getNotificationsForUser(userId: string, limit = 50) {
  const snap = await getAdminDb()
    .collection("notifications")
    .where("user_id", "==", userId)
    .get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Notification, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function getPendingApprovalsForUser(userId: string) {
  const agreements = await getAgreementsForUser(userId);
  const ids = agreements
    .filter((a) => a.status !== "CANCELLED" && a.status !== "DECLINED")
    .map((a) => a.id);
  if (!ids.length) return [] as Transaction[];

  const db = getAdminDb();
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30));

  const snaps = await Promise.all(
    chunks.map((chunk) =>
      db
        .collection("transactions")
        .where("agreement_id", "in", chunk)
        .where("approval_status", "==", "PENDING_CONFIRMATION")
        .get(),
    ),
  );

  return snaps
    .flatMap((s) => s.docs)
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Transaction, "id">) }))
    .filter((tx) => tx.created_by !== userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function adminCount(collection: string, field?: string, value?: string) {
  const db = getAdminDb();
  const snap = field && value
    ? await db.collection(collection).where(field, "==", value).get()
    : await db.collection(collection).get();
  return snap.size;
}

export async function adminListProfiles(limit = 100) {
  const snap = await getAdminDb().collection("profiles").get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Profile, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function adminListAgreements(limit = 100) {
  const snap = await getAdminDb().collection("agreements").get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<LendingAgreement, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function adminListTransactions(limit = 100) {
  const snap = await getAdminDb().collection("transactions").get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Transaction, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function adminListAiLogs(limit = 100) {
  const snap = await getAdminDb().collection("ai_extraction_logs").get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<AiExtractionLog, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function adminListAuditLogs(limit = 100) {
  const snap = await getAdminDb().collection("audit_logs").get();
  return snap.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<AuditLog, "id">) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}
