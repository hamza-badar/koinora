import Link from "next/link";
import { notFound } from "next/navigation";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/firebase/auth";
import {
  getAgreementForParticipant,
  getTransactionsForAgreement,
} from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";

export const instant = false;

export default async function AgreementTransactionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const agreement = await getAgreementForParticipant(id, profile.id);
  if (!agreement) notFound();

  const transactions = [...(await getTransactionsForAgreement(id))].reverse();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-display text-4xl">Transactions</h1>
          <p className="mt-2 font-medium text-muted-foreground">
            {agreement.description}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/agreements/${id}`}>Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {transactions.map((tx) => (
            <div key={tx.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {formatMoney(Number(tx.amount), tx.currency)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {transactionTypeLabel(tx.transaction_type)} ·{" "}
                    {paymentMethodLabel(tx.payment_method)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDisplayDateTime(tx.transaction_date)}
                  </p>
                </div>
                <ApprovalStatusBadge status={tx.approval_status} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
