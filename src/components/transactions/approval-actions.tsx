"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  approveTransaction,
  rejectTransaction,
} from "@/app/(dashboard)/transactions/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ApprovalActions({ transactionId }: { transactionId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await approveTransaction({
                transaction_id: transactionId,
                idempotency_key: crypto.randomUUID(),
              });
              if (!res.ok) toast.error(res.error);
              else {
                toast.success("Transaction confirmed");
                router.refresh();
              }
            })
          }
        >
          Approve
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => setShowReject((v) => !v)}
        >
          Reject
        </Button>
      </div>
      {showReject ? (
        <div className="space-y-2">
          <Textarea
            placeholder="Reason for rejection"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Button
            variant="destructive"
            disabled={pending || reason.trim().length < 3}
            onClick={() =>
              startTransition(async () => {
                const res = await rejectTransaction({
                  transaction_id: transactionId,
                  reason,
                });
                if (!res.ok) toast.error(res.error);
                else {
                  toast.message("Transaction rejected");
                  router.refresh();
                }
              })
            }
          >
            Confirm rejection
          </Button>
        </div>
      ) : null}
    </div>
  );
}
