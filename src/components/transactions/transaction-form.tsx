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
import type { TransactionExtractionSnapshot } from "@/types/database";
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

  // Shown only after a successful Gemini extract
  const [showExtractedFields, setShowExtractedFields] = useState(false);
  const [utr, setUtr] = useState("");
  const [externalTxnId, setExternalTxnId] = useState("");
  const [senderName, setSenderName] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [senderAccount, setSenderAccount] = useState("");
  const [receiverAccount, setReceiverAccount] = useState("");
  const [bankName, setBankName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [receiptStatus, setReceiptStatus] = useState("");
  const [extractionSnapshot, setExtractionSnapshot] =
    useState<TransactionExtractionSnapshot | null>(null);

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
      const extraction = json.extraction as TransactionExtractionSnapshot;
      setExtractionSnapshot(extraction);
      setShowExtractedFields(true);

      if (extraction.amount != null) setAmount(String(extraction.amount));
      if (extraction.transaction_date) {
        const rawTime = extraction.transaction_time ?? "12:00";
        const time = String(rawTime).slice(0, 5);
        setTransactionDate(`${extraction.transaction_date}T${time}`);
      }

      if (extraction.utr_number) setUtr(String(extraction.utr_number));
      if (extraction.transaction_id) {
        setExternalTxnId(String(extraction.transaction_id));
      }
      if (extraction.reference_number) {
        setReference(String(extraction.reference_number));
      } else if (extraction.utr_number) {
        setReference(String(extraction.utr_number));
      } else if (extraction.transaction_id) {
        setReference(String(extraction.transaction_id));
      }

      if (extraction.sender_name) setSenderName(String(extraction.sender_name));
      if (extraction.receiver_name) {
        setReceiverName(String(extraction.receiver_name));
      }
      if (extraction.sender_account_masked) {
        setSenderAccount(String(extraction.sender_account_masked));
      }
      if (extraction.receiver_account_masked) {
        setReceiverAccount(String(extraction.receiver_account_masked));
      }
      if (extraction.bank_name) setBankName(String(extraction.bank_name));
      if (extraction.upi_id) setUpiId(String(extraction.upi_id));
      if (extraction.transaction_status) {
        setReceiptStatus(String(extraction.transaction_status));
      }
      if (extraction.description) setNotes(String(extraction.description));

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
        } else if (
          /UPI|GPAY|PHONEPE|PAYTM|BHIM/i.test(String(extraction.payment_method))
        ) {
          setPaymentMethod("UPI");
        }
      }

      toast.success("Extracted fields ready — review before submitting");
      if (json.privacy_notice) toast.message(json.privacy_notice);
    } catch {
      toast.error("Extraction request failed");
    } finally {
      setExtracting(false);
    }
  }

  function resetForm() {
    setAmount("");
    setReference("");
    setNotes("");
    setUtr("");
    setExternalTxnId("");
    setSenderName("");
    setReceiverName("");
    setSenderAccount("");
    setReceiverAccount("");
    setBankName("");
    setUpiId("");
    setReceiptStatus("");
    setExtractionSnapshot(null);
    setShowExtractedFields(false);
    setFile(null);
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
        utr_number: showExtractedFields ? utr || null : null,
        sender_name: showExtractedFields ? senderName || null : null,
        receiver_name: showExtractedFields ? receiverName || null : null,
        sender_account_masked: showExtractedFields
          ? senderAccount || null
          : null,
        receiver_account_masked: showExtractedFields
          ? receiverAccount || null
          : null,
        bank_name: showExtractedFields ? bankName || null : null,
        upi_id: showExtractedFields ? upiId || null : null,
        external_transaction_id: showExtractedFields
          ? externalTxnId || null
          : null,
        receipt_status: showExtractedFields ? receiptStatus || null : null,
        description: notes || null,
        extraction_snapshot: showExtractedFields ? extractionSnapshot : null,
        idempotency_key: idempotencyKey,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success("Transaction submitted for confirmation");
      resetForm();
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
        Enter details manually, or upload a receipt and Extract with Gemini.
        Extra receipt fields appear only after a successful extract. The image
        is not stored.
      </div>

      <div className="space-y-2">
        <Label htmlFor="screenshot">Receipt screenshot (optional)</Label>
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

      {showExtractedFields ? (
        <div className="space-y-4 rounded-2xl border border-primary/25 bg-primary/5 p-4">
          <p className="text-sm font-semibold text-primary">
            Extracted from receipt — review before submitting
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="from">From</Label>
              <Input
                id="from"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to">To</Label>
              <Input
                id="to"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="utr">UTR</Label>
              <Input
                id="utr"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ext">Transaction ID</Label>
              <Input
                id="ext"
                value={externalTxnId}
                onChange={(e) => setExternalTxnId(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="upi">UPI ID</Label>
              <Input
                id="upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank">Bank</Label>
              <Input
                id="bank"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fromAcc">From account (masked)</Label>
              <Input
                id="fromAcc"
                value={senderAccount}
                onChange={(e) => setSenderAccount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toAcc">To account (masked)</Label>
              <Input
                id="toAcc"
                value={receiverAccount}
                onChange={(e) => setReceiverAccount(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Receipt status</Label>
            <Input
              id="status"
              value={receiptStatus}
              onChange={(e) => setReceiptStatus(e.target.value)}
            />
          </div>
        </div>
      ) : null}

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
