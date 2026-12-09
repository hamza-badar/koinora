import {
  addMonths,
  differenceInCalendarDays,
  differenceInCalendarMonths,
} from "date-fns";
import { fromMinorUnits, toMinorUnits } from "@/lib/utils/currency";

export type ForecastRepayment = {
  amount: number;
  date: Date | string;
};

export type ForecastScenario = {
  label: "CONSERVATIVE" | "EXPECTED" | "OPTIMISTIC";
  monthlyRate: number;
  days: number | null;
  months: number | null;
  years: number | null;
  expectedDate: string | null;
};

export type ForecastResult = {
  outstandingBalance: number;
  averageMonthlyRepayment: number | null;
  recentWeightedMonthlyRepayment: number | null;
  paymentCount: number;
  confidence: "NONE" | "LOW" | "MEDIUM" | "HIGH";
  explanation: string;
  disclaimer: string;
  scenarios: ForecastScenario[];
  insufficientHistory: boolean;
};

const DISCLAIMER =
  "These predictions are estimates based on historical repayment behavior and are not guaranteed.";

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function safeMonthlyFromTotal(
  totalPaid: number,
  firstDate: Date,
  lastDate: Date,
): number {
  const months = Math.max(
    1,
    differenceInCalendarMonths(lastDate, firstDate) + 1,
  );
  return fromMinorUnits(Math.round(toMinorUnits(totalPaid) / months));
}

function projectCompletion(
  outstanding: number,
  monthlyRate: number,
  from: Date,
): Omit<ForecastScenario, "label" | "monthlyRate"> {
  if (monthlyRate <= 0 || outstanding <= 0) {
    return { days: null, months: null, years: null, expectedDate: null };
  }

  const monthsNeeded = outstanding / monthlyRate;
  const wholeMonths = Math.ceil(monthsNeeded);
  const expectedDate = addMonths(from, wholeMonths);
  const days = differenceInCalendarDays(expectedDate, from);

  return {
    days,
    months: Math.round(monthsNeeded * 100) / 100,
    years: Math.round((monthsNeeded / 12) * 100) / 100,
    expectedDate: expectedDate.toISOString().slice(0, 10),
  };
}

/**
 * Deterministic repayment forecast from confirmed repayment history.
 * Gemini must not compute these numbers — only optionally narrate aggregates.
 */
export function computeRepaymentForecast(input: {
  outstandingBalance: number;
  repayments: ForecastRepayment[];
  asOf?: Date;
}): ForecastResult {
  const asOf = input.asOf ?? new Date();
  const outstanding = Math.max(0, input.outstandingBalance);
  const repayments = [...input.repayments]
    .map((r) => ({ amount: r.amount, date: toDate(r.date) }))
    .filter((r) => r.amount > 0 && !Number.isNaN(r.date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (outstanding <= 0) {
    return {
      outstandingBalance: 0,
      averageMonthlyRepayment: null,
      recentWeightedMonthlyRepayment: null,
      paymentCount: repayments.length,
      confidence: "HIGH",
      explanation: "The outstanding balance is already settled.",
      disclaimer: DISCLAIMER,
      insufficientHistory: false,
      scenarios: [
        {
          label: "EXPECTED",
          monthlyRate: 0,
          days: 0,
          months: 0,
          years: 0,
          expectedDate: asOf.toISOString().slice(0, 10),
        },
        {
          label: "CONSERVATIVE",
          monthlyRate: 0,
          days: 0,
          months: 0,
          years: 0,
          expectedDate: asOf.toISOString().slice(0, 10),
        },
        {
          label: "OPTIMISTIC",
          monthlyRate: 0,
          days: 0,
          months: 0,
          years: 0,
          expectedDate: asOf.toISOString().slice(0, 10),
        },
      ],
    };
  }

  if (repayments.length === 0) {
    return {
      outstandingBalance: outstanding,
      averageMonthlyRepayment: null,
      recentWeightedMonthlyRepayment: null,
      paymentCount: 0,
      confidence: "NONE",
      explanation:
        "More confirmed repayments are needed before a repayment timeline can be estimated.",
      disclaimer: DISCLAIMER,
      insufficientHistory: true,
      scenarios: [],
    };
  }

  const totalPaid = fromMinorUnits(
    repayments.reduce((sum, r) => sum + toMinorUnits(r.amount), 0),
  );
  const first = repayments[0].date;
  const last = repayments[repayments.length - 1].date;
  const averageMonthly = safeMonthlyFromTotal(totalPaid, first, last);

  // Recent weighted: last 3 repayments emphasized
  const recent = repayments.slice(-3);
  const recentTotal = fromMinorUnits(
    recent.reduce((sum, r) => sum + toMinorUnits(r.amount), 0),
  );
  const recentMonthly = safeMonthlyFromTotal(
    recentTotal,
    recent[0].date,
    recent[recent.length - 1].date,
  );

  const expectedRate = fromMinorUnits(
    Math.round(
      toMinorUnits(averageMonthly) * 0.4 + toMinorUnits(recentMonthly) * 0.6,
    ),
  );
  const conservativeRate = fromMinorUnits(
    Math.round(toMinorUnits(expectedRate) * 0.7),
  );
  const optimisticRate = fromMinorUnits(
    Math.round(toMinorUnits(expectedRate) * 1.3),
  );

  let confidence: ForecastResult["confidence"] = "LOW";
  if (repayments.length >= 6) confidence = "HIGH";
  else if (repayments.length >= 3) confidence = "MEDIUM";
  else if (repayments.length === 1) confidence = "LOW";

  // Large one-time payment / sparse history safeguards
  if (repayments.length === 1) {
    confidence = "LOW";
  }

  const scenarios: ForecastScenario[] = [
    {
      label: "CONSERVATIVE",
      monthlyRate: conservativeRate,
      ...projectCompletion(outstanding, conservativeRate, asOf),
    },
    {
      label: "EXPECTED",
      monthlyRate: expectedRate,
      ...projectCompletion(outstanding, expectedRate, asOf),
    },
    {
      label: "OPTIMISTIC",
      monthlyRate: optimisticRate,
      ...projectCompletion(outstanding, optimisticRate, asOf),
    },
  ];

  return {
    outstandingBalance: outstanding,
    averageMonthlyRepayment: averageMonthly,
    recentWeightedMonthlyRepayment: recentMonthly,
    paymentCount: repayments.length,
    confidence,
    explanation: `Based on ${repayments.length} confirmed repayment(s), the expected monthly repayment pace is approximately ${expectedRate.toFixed(2)}. Conservative and optimistic scenarios scale that pace by 70% and 130%.`,
    disclaimer: DISCLAIMER,
    insufficientHistory: repayments.length < 2,
    scenarios,
  };
}
