"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { TransactionTicketDialog } from "@/components/transactions/transaction-ticket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";
import type { Transaction } from "@/types/database";

export function ApprovalsBoard({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const searchParams = useSearchParams();
  const focusId = searchParams.get("tx");
  const [selected, setSelected] = useState<Transaction | null>(null);

  const byId = useMemo(
    () => new Map(transactions.map((tx) => [tx.id, tx])),
    [transactions],
  );

  useEffect(() => {
    if (!focusId) return;
    const match = byId.get(focusId);
    if (match) setSelected(match);
  }, [focusId, byId]);

  if (!transactions.length) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Nothing waiting for your confirmation.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {transactions.map((tx) => (
          <button
            key={tx.id}
            type="button"
            onClick={() => setSelected(tx)}
            className="w-full text-left"
          >
            <Card className="transition hover:border-primary/40">
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                <div>
                  <CardTitle>
                    {formatMoney(Number(tx.amount), tx.currency)}
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {transactionTypeLabel(tx.transaction_type)} ·{" "}
                    {paymentMethodLabel(tx.payment_method)} ·{" "}
                    {formatDisplayDateTime(tx.transaction_date)}
                  </p>
                  {tx.receiver_name || tx.sender_name ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {tx.sender_name ? `From ${tx.sender_name}` : null}
                      {tx.sender_name && tx.receiver_name ? " · " : null}
                      {tx.receiver_name ? `To ${tx.receiver_name}` : null}
                    </p>
                  ) : null}
                </div>
                <ApprovalStatusBadge status={tx.approval_status} />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-primary">Tap to review ticket</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <TransactionTicketDialog
        transaction={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        showActions
      />
    </>
  );
}
