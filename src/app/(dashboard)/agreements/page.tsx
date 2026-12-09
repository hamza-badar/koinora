import Link from "next/link";
import { requireProfile } from "@/lib/firebase/auth";
import { getAgreementsForUser } from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { computeProgressPercent } from "@/lib/calculations/balance";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const instant = false;

export default async function AgreementsPage() {
  const profile = await requireProfile();
  const agreements = await getAgreementsForUser(profile.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-label mb-2">Portfolio</p>
          <h1 className="text-display text-4xl">Agreements</h1>
          <p className="mt-2 font-medium text-muted-foreground">
            All lending relationships you participate in.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/agreements/join">Join</Link>
          </Button>
          <Button asChild>
            <Link href="/agreements/new">Create</Link>
          </Button>
        </div>
      </div>

      {!agreements.length ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            No agreements yet. Create one or join with an invitation.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {agreements.map((agreement) => {
            const progress = computeProgressPercent(
              Number(agreement.confirmed_paid),
              Number(agreement.total_payable),
            );
            const role =
              agreement.lender_id === profile.id ? "Lender" : "Borrower";
            return (
              <Link key={agreement.id} href={`/agreements/${agreement.id}`}>
                <Card className="transition hover:border-primary/40">
                  <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                    <div>
                      <CardTitle className="text-lg">
                        {agreement.description}
                      </CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {role} · {agreement.currency}
                      </p>
                    </div>
                    <Badge variant="secondary">{agreement.status}</Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>
                        Paid{" "}
                        {formatMoney(
                          Number(agreement.confirmed_paid),
                          agreement.currency,
                        )}
                      </span>
                      <span>
                        Remaining{" "}
                        {formatMoney(
                          Number(agreement.remaining_balance),
                          agreement.currency,
                        )}
                      </span>
                    </div>
                    <Progress value={progress} />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
