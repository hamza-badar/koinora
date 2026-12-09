"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import {
  markNotificationRead,
} from "@/app/(dashboard)/notifications/actions";
import { approveTransaction } from "@/app/(dashboard)/transactions/actions";
import { MarkReadButton } from "@/components/notifications/mark-read-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelative } from "@/lib/utils/dates";
import type { Notification } from "@/types/database";

const APPROVAL_TYPES = new Set([
  "REPAYMENT_SUBMITTED",
  "ADDITIONAL_LENDING",
  "TRANSACTION_APPROVED",
  "TRANSACTION_REJECTED",
]);

function isApprovalRequest(type: string) {
  return type === "REPAYMENT_SUBMITTED" || type === "ADDITIONAL_LENDING";
}

export function NotificationList({
  notifications,
}: {
  notifications: Notification[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (!notifications.length) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          No notifications yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((n) => {
        const approvalHref = n.related_transaction_id
          ? `/approvals?tx=${n.related_transaction_id}`
          : "/approvals";
        const canApprove =
          isApprovalRequest(n.type) && Boolean(n.related_transaction_id);

        return (
          <Card key={n.id} className={n.read_at ? "opacity-70" : undefined}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="min-w-0 flex-1">
                <CardTitle className="text-base">{n.title}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatRelative(n.created_at)}
                </p>
              </div>
              {!n.read_at ? <MarkReadButton id={n.id} /> : null}
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {APPROVAL_TYPES.has(n.type) ? (
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={approvalHref}
                    onClick={() => {
                      if (!n.read_at) {
                        void markNotificationRead(n.id);
                      }
                    }}
                  >
                    Open approval
                  </Link>
                </Button>
              ) : n.related_agreement_id ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/agreements/${n.related_agreement_id}`}>
                    View agreement
                  </Link>
                </Button>
              ) : null}

              {canApprove ? (
                <Button
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await approveTransaction({
                        transaction_id: n.related_transaction_id!,
                        idempotency_key: crypto.randomUUID(),
                      });
                      if (!res.ok) {
                        toast.error(res.error);
                        return;
                      }
                      await markNotificationRead(n.id);
                      toast.success("Transaction confirmed");
                      router.refresh();
                    })
                  }
                >
                  Approve now
                </Button>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
