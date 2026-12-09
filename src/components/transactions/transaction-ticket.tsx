"use client";

import type { ReactNode } from "react";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { ApprovalActions } from "@/components/transactions/approval-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";
import type { Transaction } from "@/types/database";

function Row({ label, value }: { label: string; value?: ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashed border-border/70 py-2.5 last:border-b-0">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="max-w-[60%] break-words text-right text-sm font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

export function TransactionTicketBody({
  transaction,
  showActions = false,
}: {
  transaction: Transaction;
  showActions?: boolean;
}) {
  const snap = transaction.extraction_snapshot;

  return (
    <div className="flex max-h-[min(88vh,42rem)] flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
      <div className="shrink-0 bg-primary/15 px-5 py-4">
        <p className="text-label text-primary">Payment ticket</p>
        <p className="text-metric mt-1 text-3xl text-foreground">
          {formatMoney(Number(transaction.amount), transaction.currency)}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <ApprovalStatusBadge status={transaction.approval_status} />
          <span className="text-xs text-muted-foreground">
            {transactionTypeLabel(transaction.transaction_type)} ·{" "}
            {paymentMethodLabel(transaction.payment_method)}
          </span>
        </div>
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div className="pointer-events-none absolute -left-2 top-0 size-4 -translate-y-1/2 rounded-full bg-background" />
        <div className="pointer-events-none absolute -right-2 top-0 size-4 -translate-y-1/2 rounded-full bg-background" />

        <Row
          label="Date"
          value={formatDisplayDateTime(transaction.transaction_date)}
        />
        <Row label="From" value={transaction.sender_name} />
        <Row label="To" value={transaction.receiver_name} />
        <Row label="UTR" value={transaction.utr_number} />
        <Row label="Reference" value={transaction.transaction_reference} />
        <Row label="Txn ID" value={transaction.external_transaction_id} />
        <Row label="UPI ID" value={transaction.upi_id} />
        <Row label="Bank" value={transaction.bank_name} />
        <Row label="From account" value={transaction.sender_account_masked} />
        <Row label="To account" value={transaction.receiver_account_masked} />
        <Row label="Receipt status" value={transaction.receipt_status} />
        <Row label="Notes" value={transaction.description} />
        {transaction.rejection_reason ? (
          <Row label="Rejection" value={transaction.rejection_reason} />
        ) : null}
        {snap?.confidence_score != null ? (
          <Row
            label="AI confidence"
            value={`${Math.round(Number(snap.confidence_score) * 100)}%`}
          />
        ) : null}
      </div>

      {showActions && transaction.approval_status === "PENDING_CONFIRMATION" ? (
        <div className="shrink-0 border-t border-border/70 bg-muted/30 px-5 py-4">
          <ApprovalActions transactionId={transaction.id} />
        </div>
      ) : null}
    </div>
  );
}

export function TransactionTicketDialog({
  transaction,
  open,
  onOpenChange,
  showActions = false,
}: {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showActions?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[4vh] flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-md translate-y-0 flex-col gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none data-[state=open]:slide-in-from-top-2 sm:top-[50%] sm:translate-y-[-50%] sm:rounded-3xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>
            Full payment ticket for this transaction.
          </DialogDescription>
        </DialogHeader>
        {transaction ? (
          <TransactionTicketBody
            transaction={transaction}
            showActions={showActions}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
