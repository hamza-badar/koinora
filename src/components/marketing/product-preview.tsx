"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils/cn";

export function ProductPreview({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.12 }}
      className={cn("relative", className)}
    >
      <div className="absolute -inset-6 rounded-[2rem] bg-primary/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/50 bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl dark:border-white/10 dark:bg-card/80">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-label">Agreement preview</p>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight">
              Personal lending
            </h3>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Active
          </span>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div>
            <p className="text-label">Outstanding</p>
            <p className="text-metric mt-1 text-4xl text-foreground">₹49k</p>
          </div>
          <div>
            <p className="text-label">Total payable</p>
            <p className="text-metric mt-1 text-4xl text-foreground/70">₹1L</p>
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wide text-muted-foreground">
            <span>PROGRESS</span>
            <span>51%</span>
          </div>
          <Progress value={51} className="h-2.5" />
        </div>

        <div className="mt-6 space-y-3">
          {[
            { label: "UPI repayment", amount: "₹8,000", status: "Confirmed" },
            { label: "Bank transfer", amount: "₹5,000", status: "Pending" },
          ].map((tx) => (
            <div
              key={tx.label}
              className="flex items-center justify-between rounded-2xl bg-background/70 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold tracking-tight">{tx.label}</p>
                <p className="text-label mt-1 normal-case tracking-normal">{tx.status}</p>
              </div>
              <p className="text-sm font-bold tracking-tight">{tx.amount}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
