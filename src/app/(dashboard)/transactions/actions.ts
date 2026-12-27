"use server";

import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireProfile } from "@/lib/firebase/auth";
import { newId } from "@/lib/firebase/ids";
import { addMoney, clampMoneyNonNegative, compareMoney } from "@/lib/utils/currency";
import { getLedgerDelta } from "@/lib/ledger/effects";
import {
  approveTransactionSchema,
  createTransactionSchema,
  rejectTransactionSchema,
} from "@/lib/validations/transaction";
import type { TransactionType } from "@/types/enums";

const LENDER_TYPES: TransactionType[] = [
  "INITIAL_LENDING",
  "ADDITIONAL_LENDING",
  "ADJUSTMENT",
];

export async function submitTransaction(raw: unknown) {
  const profile = await requireProfile();
  const parsed = createTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const db = getAdminDb();
  const agreementRef = db.collection("agreements").doc(data.agreement_id);
  const agreementSnap = await agreementRef.get();
  if (!agreementSnap.exists) return { ok: false as const, error: "Agreement not found" };
  const agreement = agreementSnap.data()!;

  if (agreement.status !== "ACTIVE") {
    return { ok: false as const, error: "Agreement is not active" };
  }

  const isLender = agreement.lender_id === profile.id;
  const isBorrower = agreement.borrower_id === profile.id;
  if (!isLender && !isBorrower) {
    return { ok: false as const, error: "Not authorized" };
  }

  if (
    isBorrower &&
    LENDER_TYPES.includes(data.transaction_type) &&
    data.transaction_type !== "ADJUSTMENT"
  ) {
    return { ok: false as const, error: "Borrowers cannot record lending transactions" };
  }

  const idempotencyId = `${profile.id}_${data.idempotency_key}`;
  const idemRef = db.collection("idempotency_keys").doc(idempotencyId);
  const existingKey = await idemRef.get();
  if (existingKey.exists && existingKey.data()?.response_reference) {
    return {
      ok: true as const,
      transactionId: existingKey.data()!.response_reference as string,
      deduped: true,
    };
  }

  const txId = newId();
  const now = new Date().toISOString();
  await db.collection("transactions").doc(txId).set({
    agreement_id: data.agreement_id,
    created_by: profile.id,
    amount: data.amount,
    currency: agreement.currency,
    transaction_type: data.transaction_type,
    transaction_date: data.transaction_date,
    payment_method: data.payment_method,
    transaction_reference: data.transaction_reference ?? null,
    utr_number: data.utr_number ?? null,
    sender_name: data.sender_name ?? null,
    receiver_name: data.receiver_name ?? null,
    sender_account_masked: data.sender_account_masked ?? null,
    receiver_account_masked: data.receiver_account_masked ?? null,
    bank_name: data.bank_name ?? null,
    upi_id: data.upi_id ?? null,
    external_transaction_id: data.external_transaction_id ?? null,
    receipt_status: data.receipt_status ?? null,
    description: data.description ?? null,
    extraction_snapshot: data.extraction_snapshot ?? null,
    approval_status: "PENDING_CONFIRMATION",
    confirmed_by: null,
    confirmed_at: null,
    rejection_reason: null,
    idempotency_key: data.idempotency_key,
    created_at: now,
  });

  await idemRef.set({
    user_id: profile.id,
    key: data.idempotency_key,
    operation: "submit_transaction",
    response_reference: txId,
    created_at: now,
  });

  const counterpartyId = isLender ? agreement.borrower_id : agreement.lender_id;
  if (counterpartyId) {
    await db.collection("notifications").doc(newId()).set({
      user_id: counterpartyId,
      type:
        data.transaction_type === "ADDITIONAL_LENDING"
          ? "ADDITIONAL_LENDING"
          : "REPAYMENT_SUBMITTED",
      title: "Transaction awaiting confirmation",
      message: `A ${data.transaction_type.replaceAll("_", " ").toLowerCase()} of ${data.amount} needs your confirmation.`,
      related_agreement_id: data.agreement_id,
      related_transaction_id: txId,
      read_at: null,
      created_at: now,
    });
  }

  await db.collection("audit_logs").doc(newId()).set({
    actor_id: profile.id,
    action: "TRANSACTION_SUBMITTED",
    entity_type: "transaction",
    entity_id: txId,
    previous_values: null,
    new_values: {
      amount: data.amount,
      transaction_type: data.transaction_type,
      approval_status: "PENDING_CONFIRMATION",
    },
    reason: null,
    created_at: now,
  });

  revalidatePath(`/agreements/${data.agreement_id}`);
  revalidatePath("/approvals");
  revalidatePath("/dashboard");
  revalidatePath("/notifications");

  return { ok: true as const, transactionId: txId, deduped: false };
}

export async function approveTransaction(raw: unknown) {
  const profile = await requireProfile();
  const parsed = approveTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const db = getAdminDb();
  const idempotencyId = `${profile.id}_${parsed.data.idempotency_key}`;
  const idemRef = db.collection("idempotency_keys").doc(idempotencyId);
  const existing = await idemRef.get();
  if (existing.exists && existing.data()?.operation === "confirm_transaction") {
    return {
      ok: true as const,
      agreementId: existing.data()!.response_reference as string,
      actorId: profile.id,
    };
  }

  try {
    const agreementId = await db.runTransaction(async (trx) => {
      const txRef = db.collection("transactions").doc(parsed.data.transaction_id);
      const txSnap = await trx.get(txRef);
      if (!txSnap.exists) throw new Error("Transaction not found");
      const tx = txSnap.data()!;

      if (tx.approval_status !== "PENDING_CONFIRMATION") {
        throw new Error("Transaction is not pending confirmation");
      }
      if (tx.created_by === profile.id) {
        throw new Error("Cannot confirm your own transaction");
      }

      const agreementRef = db.collection("agreements").doc(tx.agreement_id);
      const agreementSnap = await trx.get(agreementRef);
      if (!agreementSnap.exists) throw new Error("Agreement not found");
      const agreement = agreementSnap.data()!;

      if (agreement.status !== "ACTIVE") throw new Error("Agreement is not active");
      if (
        profile.id !== agreement.lender_id &&
        profile.id !== agreement.borrower_id
      ) {
        throw new Error("Not a participant");
      }

      const delta = getLedgerDelta(
        tx.transaction_type as TransactionType,
        Number(tx.amount),
      );

      let remaining = addMoney(Number(agreement.remaining_balance), delta.remainingDelta);
      let paid = addMoney(Number(agreement.confirmed_paid), delta.paidDelta);
      let total = addMoney(Number(agreement.total_payable), delta.totalPayableDelta);

      if (
        (tx.transaction_type === "REPAYMENT" ||
          tx.transaction_type === "INTEREST_PAYMENT") &&
        compareMoney(Number(tx.amount), Number(agreement.remaining_balance)) > 0
      ) {
        throw new Error("Repayment exceeds remaining balance");
      }

      remaining = clampMoneyNonNegative(remaining);
      paid = clampMoneyNonNegative(paid);

      const now = new Date().toISOString();
      const completed = compareMoney(remaining, 0) <= 0;

      trx.update(txRef, {
        approval_status: "CONFIRMED",
        confirmed_by: profile.id,
        confirmed_at: now,
      });

      trx.update(agreementRef, {
        remaining_balance: remaining,
        confirmed_paid: paid,
        total_payable: total,
        status: completed ? "COMPLETED" : agreement.status,
        completed_at: completed ? now : agreement.completed_at ?? null,
        updated_at: now,
      });

      return agreementRef.id;
    });

    const now = new Date().toISOString();
    const txSnap = await db
      .collection("transactions")
      .doc(parsed.data.transaction_id)
      .get();
    const tx = txSnap.data()!;

    await db.collection("notifications").doc(newId()).set({
      user_id: tx.created_by,
      type: "TRANSACTION_APPROVED",
      title: "Transaction confirmed",
      message: "Your transaction was confirmed by the other party.",
      related_agreement_id: agreementId,
      related_transaction_id: parsed.data.transaction_id,
      read_at: null,
      created_at: now,
    });

    await markRelatedApprovalNotificationsRead(
      db,
      profile.id,
      parsed.data.transaction_id,
      now,
    );

    await idemRef.set({
      user_id: profile.id,
      key: parsed.data.idempotency_key,
      operation: "confirm_transaction",
      response_reference: agreementId,
      created_at: now,
    });

    revalidatePath(`/agreements/${agreementId}`);
    revalidatePath("/approvals");
    revalidatePath("/dashboard");
    revalidatePath("/notifications");

    return { ok: true as const, agreementId, actorId: profile.id };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Approval failed",
    };
  }
}

export async function rejectTransaction(raw: unknown) {
  const profile = await requireProfile();
  const parsed = rejectTransactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const db = getAdminDb();
  const txRef = db.collection("transactions").doc(parsed.data.transaction_id);
  const txSnap = await txRef.get();
  if (!txSnap.exists) return { ok: false as const, error: "Transaction not found" };
  const tx = txSnap.data()!;

  if (tx.approval_status !== "PENDING_CONFIRMATION") {
    return { ok: false as const, error: "Transaction is not pending confirmation" };
  }
  if (tx.created_by === profile.id) {
    return { ok: false as const, error: "Cannot reject your own transaction" };
  }

  const agreementSnap = await db.collection("agreements").doc(tx.agreement_id).get();
  const agreement = agreementSnap.data();
  if (
    !agreement ||
    (profile.id !== agreement.lender_id && profile.id !== agreement.borrower_id)
  ) {
    return { ok: false as const, error: "Not a participant" };
  }

  const now = new Date().toISOString();
  await txRef.update({
    approval_status: "REJECTED",
    rejection_reason: parsed.data.reason.trim(),
    confirmed_by: profile.id,
    confirmed_at: now,
  });

  const rejectionReason = parsed.data.reason.trim();
  await db.collection("notifications").doc(newId()).set({
    user_id: tx.created_by,
    type: "TRANSACTION_REJECTED",
    title: "Transaction rejected",
    message: `Your transaction was rejected. Reason: ${rejectionReason}`,
    related_agreement_id: tx.agreement_id,
    related_transaction_id: parsed.data.transaction_id,
    read_at: null,
    created_at: now,
  });

  await markRelatedApprovalNotificationsRead(
    db,
    profile.id,
    parsed.data.transaction_id,
    now,
  );

  revalidatePath(`/agreements/${tx.agreement_id}`);
  revalidatePath("/approvals");
  revalidatePath("/dashboard");
  revalidatePath("/notifications");

  return { ok: true as const };
}

async function markRelatedApprovalNotificationsRead(
  db: FirebaseFirestore.Firestore,
  userId: string,
  transactionId: string,
  readAt: string,
) {
  const snap = await db
    .collection("notifications")
    .where("user_id", "==", userId)
    .where("related_transaction_id", "==", transactionId)
    .get();

  if (snap.empty) return;

  const batch = db.batch();
  for (const doc of snap.docs) {
    const type = doc.data()?.type as string | undefined;
    if (type !== "REPAYMENT_SUBMITTED" && type !== "ADDITIONAL_LENDING") {
      continue;
    }
    if (doc.data()?.read_at) continue;
    batch.update(doc.ref, { read_at: readAt });
  }
  await batch.commit();
}
