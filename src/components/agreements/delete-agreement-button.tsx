"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { deletePendingAgreement } from "@/app/(dashboard)/agreements/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function DeleteAgreementButton({ agreementId }: { agreementId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={pending}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this agreement?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the invitation so it can no longer be accepted. You can
            only delete while the other party has not accepted yet.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            className="bg-destructive text-destructive-foreground hover:brightness-110"
            onClick={(event) => {
              event.preventDefault();
              startTransition(async () => {
                const res = await deletePendingAgreement(agreementId);
                if (!res.ok) {
                  toast.error(res.error);
                  return;
                }
                toast.success("Agreement deleted");
                router.push("/agreements");
                router.refresh();
              });
            }}
          >
            {pending ? "Deleting…" : "Delete agreement"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
