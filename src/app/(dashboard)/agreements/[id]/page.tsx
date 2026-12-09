import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteAgreementButton } from "@/components/agreements/delete-agreement-button";
import { RepaymentChart } from "@/components/charts/repayment-chart";
import {
  AgreementStatusBadge,
  ApprovalStatusBadge,
} from "@/components/shared/status-badge";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { computeProgressPercent } from "@/lib/calculations/balance";
import { requireProfile } from "@/lib/firebase/auth";
import {
  getAgreementForParticipant,
  getProfileById,
  getTransactionsForAgreement,
} from "@/lib/firebase/queries";
import { formatMoney, addMoney } from "@/lib/utils/currency";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";

export const instant = false;

export default async function AgreementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const agreement = await getAgreementForParticipant(id, profile.id);
  if (!agreement) notFound();

  const counterpartyId =
    agreement.lender_id === profile.id
      ? agreement.borrower_id
      : agreement.lender_id;

  const [counterparty, transactions] = await Promise.all([
    counterpartyId ? getProfileById(counterpartyId) : Promise.resolve(null),
    getTransactionsForAgreement(id),
  ]);

  const role = agreement.lender_id === profile.id ? "LENDER" : "BORROWER";
  const canDelete =
    role === "LENDER" &&
    agreement.status === "AWAITING_ACCEPTANCE" &&
    !agreement.borrower_id &&
    !agreement.accepted_at;
  const progress = computeProgressPercent(
    Number(agreement.confirmed_paid),
    Number(agreement.total_payable),
  );

  const confirmedRepayments = transactions.filter(
    (t) =>
      t.approval_status === "CONFIRMED" &&
      (t.transaction_type === "REPAYMENT" ||
        t.transaction_type === "INTEREST_PAYMENT"),
  );

  const chartData = confirmedRepayments.map((t, index) => {
    const cumulativePaid = confirmedRepayments
      .slice(0, index + 1)
      .reduce((sum, item) => addMoney(sum, Number(item.amount)), 0);
    return {
      date: formatDisplayDate(t.transaction_date),
      cumulativePaid,
      remaining: Math.max(0, Number(agreement.total_payable) - cumulativePaid),
      expected: null,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className={cn(
                "text-display text-3xl sm:text-4xl",
                agreement.status === "CANCELLED" &&
                  "text-muted-foreground line-through",
              )}
            >
              {counterparty?.full_name ?? "Awaiting borrower"}
            </h1>
            <AgreementStatusBadge status={agreement.status} />
          </div>
          <p
            className={cn(
              "mt-2 text-muted-foreground",
              agreement.status === "CANCELLED" && "line-through",
            )}
          >
            {agreement.description}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Agreement {agreement.id} · Created{" "}
            {formatDisplayDate(agreement.created_at)} · You are the{" "}
            {role.toLowerCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href={`/agreements/${id}/transactions`}>Transactions</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/agreements/${id}/forecast`}>Forecast</Link>
          </Button>
          {canDelete ? <DeleteAgreementButton agreementId={agreement.id} /> : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Original principal", formatMoney(Number(agreement.principal_amount), agreement.currency)],
          ["Total payable", formatMoney(Number(agreement.total_payable), agreement.currency)],
          ["Confirmed repayments", formatMoney(Number(agreement.confirmed_paid), agreement.currency)],
          ["Outstanding balance", formatMoney(Number(agreement.remaining_balance), agreement.currency)],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-metric text-xl">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progress · {progress}%</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Repayment chart</CardTitle>
        </CardHeader>
        <CardContent>
          <RepaymentChart data={chartData} currency={agreement.currency} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add transaction</CardTitle>
        </CardHeader>
        <CardContent>
          {agreement.status === "ACTIVE" ? (
            <TransactionForm agreementId={agreement.id} role={role} />
          ) : (
            <p className="text-sm text-muted-foreground">
              {agreement.status === "AWAITING_ACCEPTANCE"
                ? "Transactions and Gemini extract are available after the other party accepts this agreement."
                : agreement.status === "CANCELLED" ||
                    agreement.status === "DECLINED"
                  ? "This agreement is closed, so new transactions and extract are unavailable."
                  : agreement.status === "COMPLETED"
                    ? "This agreement is completed. New transactions are closed."
                    : "New transactions are unavailable for this agreement status."}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            [...transactions].reverse().map((tx) => (
              <div
                key={tx.id}
                className="rounded-xl border border-border p-4 md:grid md:grid-cols-[1.2fr_1fr_1fr_1fr] md:items-center md:gap-3"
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
                </p>
                <div className="md:text-right">
                  <ApprovalStatusBadge status={tx.approval_status} />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
