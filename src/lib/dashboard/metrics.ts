import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import { addMoney } from "@/lib/utils/currency";
import type { LendingAgreement, Transaction } from "@/types/database";

function isCountableAgreement(status: string) {
  return status !== "CANCELLED" && status !== "DECLINED";
}

export async function getDashboardData(userId: string) {
  const db = getAdminDb();

  const [asLender, asBorrower] = await Promise.all([
    db.collection("agreements").where("lender_id", "==", userId).get(),
    db.collection("agreements").where("borrower_id", "==", userId).get(),
  ]);

  const agreementMap = new Map<string, LendingAgreement>();
  for (const doc of [...asLender.docs, ...asBorrower.docs]) {
    agreementMap.set(doc.id, {
      id: doc.id,
      ...(doc.data() as Omit<LendingAgreement, "id">),
    });
  }
  const agreements = [...agreementMap.values()].sort((a, b) =>
    b.updated_at.localeCompare(a.updated_at),
  );

  // Skip cancelled/declined agreements for transaction fan-out queries
  const liveAgreementIds = agreements
    .filter((a) => isCountableAgreement(a.status))
    .map((a) => a.id)
    .slice(0, 30);

  let pendingApprovals: Transaction[] = [];

  if (liveAgreementIds.length) {
    const pendingSnap = await db
      .collection("transactions")
      .where("agreement_id", "in", liveAgreementIds)
      .where("approval_status", "==", "PENDING_CONFIRMATION")
      .get();

    pendingApprovals = pendingSnap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Transaction, "id">) }))
      .filter((tx) => tx.created_by !== userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 10);
  }

  let totalLent = 0;
  let totalBorrowed = 0;
  let totalReceived = 0;
  let totalRepaid = 0;
  let outstandingReceivables = 0;
  let outstandingPayables = 0;
  let activeAgreements = 0;

  for (const a of agreements) {
    if (!isCountableAgreement(a.status)) continue;

    if (a.status === "ACTIVE") activeAgreements += 1;

    if (a.lender_id === userId) {
      totalLent = addMoney(totalLent, Number(a.principal_amount));
      totalReceived = addMoney(totalReceived, Number(a.confirmed_paid));
      if (a.status === "ACTIVE" || a.status === "COMPLETED") {
        outstandingReceivables = addMoney(
          outstandingReceivables,
          Number(a.remaining_balance),
        );
      }
    }

    if (a.borrower_id === userId) {
      totalBorrowed = addMoney(totalBorrowed, Number(a.total_payable));
      totalRepaid = addMoney(totalRepaid, Number(a.confirmed_paid));
      if (a.status === "ACTIVE" || a.status === "COMPLETED") {
        outstandingPayables = addMoney(
          outstandingPayables,
          Number(a.remaining_balance),
        );
      }
    }
  }

  return {
    agreements,
    metrics: {
      totalLent,
      totalBorrowed,
      totalReceived,
      totalRepaid,
      outstandingReceivables,
      outstandingPayables,
      activeAgreements,
      pendingApprovals: pendingApprovals.length,
    },
    pendingApprovals,
    recentAgreements: agreements.slice(0, 8),
  };
}
