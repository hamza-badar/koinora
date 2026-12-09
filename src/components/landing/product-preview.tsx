"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartData = [
  { month: "Sep", paid: 12000 },
  { month: "Oct", paid: 20000 },
  { month: "Nov", paid: 27000 },
  { month: "Dec", paid: 35000 },
  { month: "Jan", paid: 42000 },
  { month: "Feb", paid: 51000 },
];

export function ProductPreview() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xl dark:glow-card-selected">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Agreement preview
          </p>
          <h3 className="mt-1 text-lg font-semibold text-foreground">
            Personal lending · INR
          </h3>
        </div>
        <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
          Active
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted/60 p-3 dark:bg-elevated">
          <p className="text-xs text-muted-foreground">Outstanding</p>
          <p className="mt-1 text-xl font-semibold tracking-tight dark:glow-metric">
            ₹49,000
          </p>
        </div>
        <div className="rounded-xl bg-muted/60 p-3 dark:bg-elevated">
          <p className="text-xs text-muted-foreground">Total payable</p>
          <p className="mt-1 text-xl font-semibold tracking-tight">₹1,00,000</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Repayment progress</span>
          <span>51%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[51%] rounded-full bg-primary dark:shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_45%,transparent)]" />
        </div>
      </div>

      <div className="mt-5 h-36">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" hide />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--card)",
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="paid"
              stroke="#2563EB"
              fill="url(#paidFill)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 space-y-2">
        {[
          { label: "UPI repayment", amount: "₹8,000", status: "Confirmed" },
          { label: "Bank transfer", amount: "₹5,000", status: "Pending" },
        ].map((tx) => (
          <div
            key={tx.label}
            className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 text-sm"
          >
            <div>
              <p className="font-medium text-foreground">{tx.label}</p>
              <p className="text-xs text-muted-foreground">{tx.status}</p>
            </div>
            <p className="font-medium">{tx.amount}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Illustrative product preview — not live account data.
      </p>
    </div>
  );
}
