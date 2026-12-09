import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeRepaymentForecast } from "@/lib/calculations/forecast";
import { requireProfile } from "@/lib/firebase/auth";
import {
  getAgreementForParticipant,
  getTransactionsForAgreement,
} from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDate } from "@/lib/utils/dates";

export const instant = false;

export default async function ForecastPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const agreement = await getAgreementForParticipant(id, profile.id);
  if (!agreement) notFound();

  const transactions = await getTransactionsForAgreement(id);
  const repayments = transactions.filter(
    (t) =>
      t.approval_status === "CONFIRMED" &&
      (t.transaction_type === "REPAYMENT" ||
        t.transaction_type === "INTEREST_PAYMENT"),
  );

  const forecast = computeRepaymentForecast({
    outstandingBalance: Number(agreement.remaining_balance),
    repayments: repayments.map((t) => ({
      amount: Number(t.amount),
      date: t.transaction_date,
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-display text-3xl sm:text-4xl">
            Your estimated repayment completion
          </h1>
          <p className="mt-2 font-medium text-muted-foreground">
            Deterministic estimates from confirmed repayment history.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/agreements/${id}`}>Back</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Outstanding</CardTitle>
        </CardHeader>
        <CardContent className="text-metric text-3xl text-primary">
          {formatMoney(forecast.outstandingBalance, agreement.currency)}
        </CardContent>
      </Card>

      {forecast.insufficientHistory || forecast.scenarios.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-muted-foreground">
            {forecast.explanation}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {forecast.scenarios.map((scenario) => (
            <Card
              key={scenario.label}
              className={
                scenario.label === "EXPECTED"
                  ? "border-primary/30"
                  : undefined
              }
            >
              <CardHeader>
                <CardTitle className="text-base">{scenario.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  Monthly pace:{" "}
                  {formatMoney(scenario.monthlyRate, agreement.currency)}
                </p>
                <p>Days: {scenario.days ?? "—"}</p>
                <p>Months: {scenario.months ?? "—"}</p>
                <p>Years: {scenario.years ?? "—"}</p>
                <p>
                  Expected date:{" "}
                  {scenario.expectedDate
                    ? formatDisplayDate(scenario.expectedDate)
                    : "—"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How this estimate was produced</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>{forecast.explanation}</p>
          <p>Forecast confidence: {forecast.confidence}</p>
          <p className="rounded-lg border border-border bg-muted/40 p-3 text-foreground">
            {forecast.disclaimer}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
