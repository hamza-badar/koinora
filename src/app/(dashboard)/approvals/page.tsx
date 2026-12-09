import { ApprovalActions } from "@/components/transactions/approval-actions";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/firebase/auth";
import { getPendingApprovalsForUser } from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import {
  paymentMethodLabel,
  transactionTypeLabel,
} from "@/lib/utils/labels";

export const instant = false;

export default async function ApprovalsPage() {
  const profile = await requireProfile();
  const pending = await getPendingApprovalsForUser(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-display text-4xl">Approvals</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Confirm or reject transactions submitted by the other party.
        </p>
      </div>

      {!pending.length ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Nothing waiting for your confirmation.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pending.map((tx) => (
            <Card key={tx.id}>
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
                </div>
                <ApprovalStatusBadge status={tx.approval_status} />
              </CardHeader>
              <CardContent className="space-y-3">
                {tx.transaction_reference ? (
                  <p className="text-sm text-muted-foreground">
                    Reference: {tx.transaction_reference}
                  </p>
                ) : null}
                {tx.description ? (
                  <p className="text-sm">{tx.description}</p>
                ) : null}
                <ApprovalActions transactionId={tx.id} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
