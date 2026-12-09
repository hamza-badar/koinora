import Link from "next/link";
import { OnboardingCards } from "@/components/dashboard/onboarding-cards";
import {
  AgreementStatusBadge,
  ApprovalStatusBadge,
} from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getDashboardData } from "@/lib/dashboard/metrics";
import { requireProfile } from "@/lib/firebase/auth";
import { formatMoney } from "@/lib/utils/currency";
import { computeProgressPercent } from "@/lib/calculations/balance";
import { formatDisplayDate, formatRelative } from "@/lib/utils/dates";
import { transactionTypeLabel } from "@/lib/utils/labels";

export const instant = false;

export default async function DashboardPage() {
  const profile = await requireProfile();
  const data = await getDashboardData(profile.id);
  const firstName = profile.full_name.split(" ")[0] ?? "there";

  if (data.agreements.length === 0) {
    return <OnboardingCards />;
  }

  const m = data.metrics;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label mb-2">Dashboard</p>
          <h1 className="text-display text-4xl sm:text-5xl">
            Hello, {firstName}
          </h1>
          <p className="mt-2 max-w-xl font-medium text-muted-foreground">
            Your lending and borrowing overview from confirmed ledger data.
          </p>
        </div>
        <Button asChild>
          <Link href="/agreements/new">Create new agreement</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total money lent", value: formatMoney(m.totalLent) },
          { label: "Total money borrowed", value: formatMoney(m.totalBorrowed) },
          { label: "Total received", value: formatMoney(m.totalReceived) },
          { label: "Total repaid", value: formatMoney(m.totalRepaid) },
          {
            label: "Outstanding receivables",
            value: formatMoney(m.outstandingReceivables),
            glow: true,
          },
          {
            label: "Outstanding payables",
            value: formatMoney(m.outstandingPayables),
            glow: true,
          },
          { label: "Active agreements", value: String(m.activeAgreements) },
          { label: "Pending approvals", value: String(m.pendingApprovals) },
        ].map((card) => (
          <Card key={card.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={`text-metric text-3xl ${
                  card.glow ? "text-primary" : ""
                }`}
              >
                {card.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active agreements</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/agreements">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.agreements
              .filter(
                (a) =>
                  a.status === "ACTIVE" || a.status === "AWAITING_ACCEPTANCE",
              )
              .slice(0, 5)
              .map((agreement) => {
                const progress = computeProgressPercent(
                  Number(agreement.confirmed_paid),
                  Number(agreement.total_payable),
                );
                const role =
                  agreement.lender_id === profile.id ? "Lender" : "Borrower";
                return (
                  <Link
                    key={agreement.id}
                    href={`/agreements/${agreement.id}`}
                    className="block rounded-xl border border-border p-4 transition hover:border-primary/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{agreement.description}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {role} · {formatDisplayDate(agreement.start_date)}
                        </p>
                      </div>
                      <AgreementStatusBadge status={agreement.status} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span>
                        {formatMoney(
                          Number(agreement.confirmed_paid),
                          agreement.currency,
                        )}{" "}
                        /{" "}
                        {formatMoney(
                          Number(agreement.total_payable),
                          agreement.currency,
                        )}
                      </span>
                      <span className="text-muted-foreground">
                        {formatMoney(
                          Number(agreement.remaining_balance),
                          agreement.currency,
                        )}{" "}
                        left
                      </span>
                    </div>
                    <Progress className="mt-2" value={progress} />
                  </Link>
                );
              })}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending approvals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.pendingApprovals.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No transactions waiting for your confirmation.
                </p>
              ) : (
                data.pendingApprovals.map((tx) => (
                  <Link
                    key={tx.id}
                    href="/approvals"
                    className="block rounded-lg border border-border px-3 py-2 text-sm hover:border-primary/40"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium">
                        {formatMoney(Number(tx.amount), tx.currency)}
                      </span>
                      <ApprovalStatusBadge status={tx.approval_status} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {transactionTypeLabel(tx.transaction_type)} ·{" "}
                      {formatRelative(tx.created_at)}
                    </p>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentAgreements.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity yet.</p>
              ) : (
                data.recentAgreements.map((agreement) => (
                  <Link
                    key={agreement.id}
                    href={`/agreements/${agreement.id}`}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:border-primary/40"
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate font-medium ${
                          agreement.status === "CANCELLED"
                            ? "text-muted-foreground line-through"
                            : ""
                        }`}
                      >
                        {agreement.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelative(agreement.updated_at)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p>
                        {formatMoney(
                          Number(agreement.principal_amount),
                          agreement.currency,
                        )}
                      </p>
                      <div className="mt-1 flex justify-end">
                        <AgreementStatusBadge status={agreement.status} />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
