"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { markNotificationRead } from "@/app/(dashboard)/notifications/actions";
import { approveTransaction } from "@/app/(dashboard)/transactions/actions";
import { MarkReadButton } from "@/components/notifications/mark-read-button";
import { ApprovalStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { NotificationWithStatus } from "@/lib/firebase/queries";
import { formatRelative } from "@/lib/utils/dates";

function isReceiverApprovalRequest(type: string) {
  return type === "REPAYMENT_SUBMITTED" || type === "ADDITIONAL_LENDING";
}

function isSenderOutcome(type: string) {
  return type === "TRANSACTION_APPROVED" || type === "TRANSACTION_REJECTED";
}

export function NotificationList({
  notifications,
}: {
  notifications: NotificationWithStatus[];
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
        const receiverRequest = isReceiverApprovalRequest(n.type);
        const senderOutcome = isSenderOutcome(n.type);
        const liveStatus = n.related_approval_status;
        const stillPending =
          receiverRequest && liveStatus === "PENDING_CONFIRMATION";
        const alreadyResolved =
          receiverRequest &&
          (liveStatus === "CONFIRMED" || liveStatus === "REJECTED");
        const approvalHref = n.related_transaction_id
          ? `/approvals?tx=${n.related_transaction_id}`
          : "/approvals";
        const agreementHref = n.related_agreement_id
          ? `/agreements/${n.related_agreement_id}`
          : null;

        return (
          <Card key={n.id} className={n.read_at ? "opacity-70" : undefined}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">
                    {alreadyResolved
                      ? liveStatus === "CONFIRMED"
                        ? "Transaction confirmed"
                        : "Transaction rejected"
                      : n.title}
                  </CardTitle>
                  {n.type === "TRANSACTION_APPROVED" ||
                  (receiverRequest && liveStatus === "CONFIRMED") ? (
                    <ApprovalStatusBadge status="CONFIRMED" />
                  ) : null}
                  {n.type === "TRANSACTION_REJECTED" ||
                  (receiverRequest && liveStatus === "REJECTED") ? (
                    <ApprovalStatusBadge status="REJECTED" />
                  ) : null}
                  {stillPending ? (
                    <ApprovalStatusBadge status="PENDING_CONFIRMATION" />
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {alreadyResolved
                    ? liveStatus === "CONFIRMED"
                      ? "This transaction has already been confirmed."
                      : "This transaction has already been rejected."
                    : n.message}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatRelative(n.created_at)}
                </p>
              </div>
              {!n.read_at ? <MarkReadButton id={n.id} /> : null}
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {stillPending ? (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={approvalHref}
                      onClick={() => {
                        if (!n.read_at) void markNotificationRead(n.id);
                      }}
                    >
                      Open approval
                    </Link>
                  </Button>
                  {n.related_transaction_id ? (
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
                </>
              ) : null}

              {alreadyResolved && agreementHref ? (
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={agreementHref}
                    onClick={() => {
                      if (!n.read_at) void markNotificationRead(n.id);
                    }}
                  >
                    View agreement
                  </Link>
                </Button>
              ) : null}

              {senderOutcome && agreementHref ? (
                <Button asChild variant="outline" size="sm">
                  <Link
                    href={agreementHref}
                    onClick={() => {
                      if (!n.read_at) void markNotificationRead(n.id);
                    }}
                  >
                    View agreement
                  </Link>
                </Button>
              ) : null}

              {!receiverRequest && !senderOutcome && agreementHref ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={agreementHref}>View agreement</Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
