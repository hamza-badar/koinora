"use client";

import { useState } from "react";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { TransactionTicketDialog } from "@/components/transactions/transaction-ticket";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";
import type { Transaction } from "@/types/database";

export function TransactionTimeline({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const [selected, setSelected] = useState<Transaction | null>(null);

  if (!transactions.length) {
    return (
      <p className="text-sm text-muted-foreground">No transactions yet.</p>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {[...transactions].reverse().map((tx) => (
          <button
            key={tx.id}
            type="button"
            onClick={() => setSelected(tx)}
            className="w-full rounded-xl border border-border p-4 text-left transition hover:border-primary/40 hover:bg-primary/5 md:grid md:grid-cols-[1.2fr_1fr_1fr_1fr] md:items-center md:gap-3"
          >
            <div>
              <p className="font-medium">
                {formatMoney(Number(tx.amount), tx.currency)}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDisplayDateTime(tx.transaction_date)}
              </p>
            </div>
            <p className="text-sm">
              {transactionTypeLabel(tx.transaction_type)}
            </p>
            <p className="text-sm text-muted-foreground">
              {paymentMethodLabel(tx.payment_method)}
              {tx.receiver_name ? ` · ${tx.receiver_name}` : ""}
            </p>
            <div className="md:text-right">
              <ApprovalStatusBadge status={tx.approval_status} />
            </div>
          </button>
        ))}
      </div>

      <TransactionTicketDialog
        transaction={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </>
  );
}
