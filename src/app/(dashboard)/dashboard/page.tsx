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

      <div className="grid min-w-0 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="min-w-0">
          <CardHeader className="flex flex-col items-start gap-2 space-y-0 md:flex-row md:items-center md:justify-between">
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
                    className="block min-w-0 rounded-xl border border-border p-4 transition hover:border-primary/40"
                  >
                    <div className="flex flex-col items-start gap-2 md:flex-row md:items-start md:justify-between md:gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-medium">
                          {agreement.description}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {role} · {formatDisplayDate(agreement.start_date)}
                        </p>
                      </div>
                      <AgreementStatusBadge
                        status={agreement.status}
                        className="shrink-0"
                      />
                    </div>
                    <div className="mt-3 flex flex-col gap-1 text-sm md:flex-row md:items-center md:justify-between">
                      <span className="break-words">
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

        <div className="min-w-0 space-y-6">
          <Card className="min-w-0">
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
                    className="block min-w-0 rounded-lg border border-border px-3 py-3 text-sm hover:border-primary/40 md:py-2"
                  >
                    <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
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

          <Card className="min-w-0">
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
                    className="flex min-w-0 flex-col gap-3 rounded-lg border border-border px-3 py-3 text-sm hover:border-primary/40 md:flex-row md:items-center md:justify-between md:py-2"
                  >
                    <div className="min-w-0">
                      <p
                        className={`break-words font-medium md:truncate ${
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
                    <div className="md:shrink-0 md:text-right">
                      <p>
                        {formatMoney(
                          Number(agreement.principal_amount),
                          agreement.currency,
                        )}
                      </p>
                      <div className="mt-1 flex md:justify-end">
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
