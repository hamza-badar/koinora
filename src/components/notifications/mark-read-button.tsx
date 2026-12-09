"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { markNotificationRead } from "@/app/(dashboard)/notifications/actions";

export function MarkReadButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() => startTransition(() => markNotificationRead(id))}
    >
      Mark read
    </Button>
  );
}
