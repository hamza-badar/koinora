import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminListTransactions } from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";

export const instant = false;

export default async function AdminTransactionsPage() {
  await requireAdmin();
  const data = await adminListTransactions();

  return (
    <div className="space-y-6">
      <h1 className="text-display text-4xl">Transactions</h1>
      <div className="space-y-3">
        {data.map((tx) => (
          <Card key={tx.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <CardTitle className="text-base">
                {formatMoney(Number(tx.amount), tx.currency)}
              </CardTitle>
              <ApprovalStatusBadge status={tx.approval_status} />
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {transactionTypeLabel(tx.transaction_type)} ·{" "}
              {paymentMethodLabel(tx.payment_method)} ·{" "}
              {formatDisplayDateTime(tx.transaction_date)}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
