"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { submitTransaction } from "@/app/(dashboard)/transactions/actions";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PaymentMethod, TransactionType } from "@/types/enums";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";

export function TransactionForm({
  agreementId,
  role,
}: {
  agreementId: string;
  role: "LENDER" | "BORROWER";
}) {
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState("");
  const [transactionType, setTransactionType] = useState<TransactionType>(
    role === "BORROWER" ? "REPAYMENT" : "ADDITIONAL_LENDING",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 16),
  );
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);

  async function extractFromScreenshot() {
    if (!file) return;
    setExtracting(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("agreement_id", agreementId);
      const res = await fetch("/api/ai/extract", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Extraction failed");
        return;
      }
      const extraction = json.extraction;
      if (extraction.amount != null) setAmount(String(extraction.amount));
      if (extraction.transaction_date) {
        const rawTime = extraction.transaction_time ?? "12:00";
        const time = rawTime.slice(0, 5);
        setTransactionDate(`${extraction.transaction_date}T${time}`);
      }
      // Prefer UTR (settlement id), then UPI/app transaction id
      const reference =
        extraction.utr_number ||
        extraction.transaction_id ||
        extraction.reference_number;
      if (reference) setReference(String(reference));

      if (extraction.payment_method) {
        const method = String(extraction.payment_method)
          .toUpperCase()
          .replace(/\s+/g, "_");
        if (
          [
            "UPI",
            "BANK_TRANSFER",
            "IMPS",
            "NEFT",
            "RTGS",
            "CASH",
            "OTHER",
          ].includes(method)
        ) {
          setPaymentMethod(method as PaymentMethod);
        } else if (/UPI|GPAY|PHONEPE|PAYTM|BHIM/i.test(extraction.payment_method)) {
          setPaymentMethod("UPI");
        }
      }

      const noteParts = [
        extraction.description,
        extraction.receiver_name
          ? `To: ${extraction.receiver_name}`
          : null,
        extraction.sender_name ? `From: ${extraction.sender_name}` : null,
        extraction.upi_id ? `UPI: ${extraction.upi_id}` : null,
        extraction.bank_name ? `Bank: ${extraction.bank_name}` : null,
        extraction.transaction_status
          ? `Status: ${extraction.transaction_status}`
          : null,
      ].filter(Boolean);
      if (noteParts.length) setNotes(noteParts.join(" · "));

      toast.success("Review the extracted fields before submitting");
      if (json.privacy_notice) toast.message(json.privacy_notice);
    } catch {
      toast.error("Extraction request failed");
    } finally {
      setExtracting(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const idempotencyKey = crypto.randomUUID();
      const res = await submitTransaction({
        agreement_id: agreementId,
        amount: Number(amount),
        transaction_date: new Date(transactionDate).toISOString(),
        transaction_type: transactionType,
        payment_method: paymentMethod,
        transaction_reference: reference || null,
        description: notes || null,
        idempotency_key: idempotencyKey,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      if (file) {
        const body = new FormData();
        body.append("file", file);
        body.append("transaction_id", res.transactionId);
        await fetch("/api/storage/upload", { method: "POST", body });
      }

      toast.success("Transaction submitted for confirmation");
      setAmount("");
      setReference("");
      setNotes("");
      setFile(null);
    });
  }

  const lenderTypes: TransactionType[] = [
    "INITIAL_LENDING",
    "ADDITIONAL_LENDING",
    "REPAYMENT",
    "ADJUSTMENT",
  ];
  const borrowerTypes: TransactionType[] = [
    "REPAYMENT",
    "INTEREST_PAYMENT",
    "REFUND",
  ];
  const types = role === "LENDER" ? lenderTypes : borrowerTypes;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        Screenshots may be processed by Google Gemini for field extraction.
        AI output is never proof of payment and never updates balances.
      </div>

      <div className="space-y-2">
        <Label htmlFor="screenshot">Transaction screenshot (optional)</Label>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            id="screenshot"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="sm:flex-1"
          />
          <Button
            type="button"
            onClick={extractFromScreenshot}
            disabled={!file || extracting}
            className="shrink-0"
          >
            {extracting ? "Extracting…" : "Extract with Gemini"}
          </Button>
        </div>
        {!file ? (
          <p className="text-xs text-muted-foreground">
            Choose a receipt screenshot to enable extraction.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Selected: {file.name}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            required
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="when">Date & time</Label>
          <DateTimePicker
            id="when"
            value={transactionDate}
            onChange={setTransactionDate}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Type</Label>
          <select
            className="flex h-11 w-full rounded-2xl border border-border/70 bg-card/70 px-4 text-sm font-medium dark:bg-white/5"
            value={transactionType}
            onChange={(e) =>
              setTransactionType(e.target.value as TransactionType)
            }
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {transactionTypeLabel(t)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>Payment method</Label>
          <select
            className="flex h-11 w-full rounded-2xl border border-border/70 bg-card/70 px-4 text-sm font-medium dark:bg-white/5"
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(e.target.value as PaymentMethod)
            }
          >
            {["UPI", "BANK_TRANSFER", "IMPS", "NEFT", "RTGS", "CASH", "OTHER"].map(
              (m) => (
                <option key={m} value={m}>
                  {paymentMethodLabel(m)}
                </option>
              ),
            )}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ref">Reference / UTR</Label>
        <Input
          id="ref"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={pending || !amount}>
        {pending ? "Submitting…" : "Submit for confirmation"}
      </Button>
    </form>
  );
}
