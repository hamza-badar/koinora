import Link from "next/link";
import { requireProfileWithData } from "@/lib/firebase/auth";
import { getAgreementsForUser } from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { computeProgressPercent } from "@/lib/calculations/balance";
import { AgreementStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils/cn";

export const instant = false;

export default async function AgreementsPage() {
  const { profile, data: agreements } =
    await requireProfileWithData(getAgreementsForUser);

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
            const cancelled = agreement.status === "CANCELLED";
            return (
              <Link key={agreement.id} href={`/agreements/${agreement.id}`}>
                <Card
                  className={cn(
                    "transition hover:border-primary/40",
                    cancelled && "opacity-75",
                  )}
                >
                  <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                    <div>
                      <CardTitle
                        className={cn(
                          "text-lg",
                          cancelled && "text-muted-foreground line-through",
                        )}
                      >
                        {agreement.description}
                      </CardTitle>
                      <p
                        className={cn(
                          "mt-1 text-sm text-muted-foreground",
                          cancelled && "line-through",
                        )}
                      >
                        {role} · {agreement.currency}
                      </p>
                    </div>
                    <AgreementStatusBadge status={agreement.status} />
                  </CardHeader>
                  <CardContent>
                    <div
                      className={cn(
                        "mb-2 flex justify-between text-sm",
                        cancelled && "text-muted-foreground line-through",
                      )}
                    >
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
                    <Progress value={cancelled ? 0 : progress} />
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
