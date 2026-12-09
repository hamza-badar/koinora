"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/utils/currency";

export type ChartPoint = {
  date: string;
  cumulativePaid: number;
  remaining: number;
  expected?: number | null;
};

export function RepaymentChart({
  data,
  currency,
}: {
  data: ChartPoint[];
  currency: string;
}) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
        Confirmed repayments will appear here.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value) =>
              formatMoney(Number(value ?? 0), currency)
            }
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--card)",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="cumulativePaid"
            name="Confirmed repaid"
            stroke="#2563EB"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="remaining"
            name="Remaining"
            stroke="#94A3B8"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="expected"
            name="Expected trend"
            stroke="#3B82F6"
            strokeDasharray="6 4"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
