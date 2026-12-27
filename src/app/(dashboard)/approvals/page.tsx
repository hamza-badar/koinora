import { Suspense } from "react";
import { ApprovalsBoard } from "@/components/transactions/approvals-board";
import { requireProfileWithData } from "@/lib/firebase/auth";
import { getPendingApprovalsForUser } from "@/lib/firebase/queries";

export const instant = false;

export default async function ApprovalsPage() {
  const { data: pending } = await requireProfileWithData(
    getPendingApprovalsForUser,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-display text-4xl">Approvals</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Confirm or reject transactions submitted by the other party.
        </p>
      </div>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <ApprovalsBoard transactions={pending} />
      </Suspense>
    </div>
  );
}
