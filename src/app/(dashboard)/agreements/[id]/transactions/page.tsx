import Link from "next/link";
import { notFound } from "next/navigation";
import { TransactionTimeline } from "@/components/transactions/transaction-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/firebase/auth";
import {
  getAgreementForParticipant,
  getTransactionsForAgreement,
} from "@/lib/firebase/queries";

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

  const transactions = await getTransactionsForAgreement(id);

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
        <CardContent>
          <TransactionTimeline transactions={transactions} />
        </CardContent>
      </Card>
    </div>
  );
}
