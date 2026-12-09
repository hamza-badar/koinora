"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  acceptInvitationByHash,
  declineInvitationByHash,
  lookupInvitation,
} from "@/app/(dashboard)/agreements/actions";
import { formatMoney } from "@/lib/utils/currency";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Preview = {
  agreementId: string;
  lender: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    email: string;
  };
  principal_amount: number;
  currency: string;
  interest_type: string;
  interest_value: number | null;
  total_payable: number;
  description: string;
  start_date: string;
  expected_repayment_date: string | null;
  repayment_frequency: string;
};

export function JoinInvitationForm({
  initialToken,
}: {
  initialToken?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialToken ?? "");
  const [tokenHash, setTokenHash] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [pending, startTransition] = useTransition();

  function verify() {
    startTransition(async () => {
      const res = await lookupInvitation(value, "browser");
      if (!res.ok) {
        toast.error(res.error);
        setPreview(null);
        setTokenHash(null);
        return;
      }
      setPreview(res.preview as Preview);
      setTokenHash(res.tokenHash);
    });
  }

  function accept() {
    if (!tokenHash) return;
    startTransition(async () => {
      const res = await acceptInvitationByHash(tokenHash);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Agreement accepted");
      router.push(`/agreements/${res.agreementId}`);
    });
  }

  function decline() {
    if (!tokenHash) return;
    startTransition(async () => {
      const res = await declineInvitationByHash(tokenHash);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.message("Invitation declined");
      setPreview(null);
      setTokenHash(null);
    });
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Join an agreement</h1>
        <p className="mt-1 text-muted-foreground">
          Enter an invitation code or paste an invitation link.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invitation</CardTitle>
          <CardDescription>
            Verification is rate-limited to protect against guessing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite">Code or link</Label>
            <Input
              id="invite"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="KOIN-XXXX-XXXX or https://…/invitations/…"
            />
          </div>
          <Button onClick={verify} disabled={pending || value.trim().length < 6}>
            {pending ? "Checking…" : "Verify invitation"}
          </Button>
        </CardContent>
      </Card>

      {preview ? (
        <Card className="dark:glow-card-selected">
          <CardHeader>
            <CardTitle>Agreement preview</CardTitle>
            <CardDescription>Review carefully before accepting.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={preview.lender.avatar_url ?? undefined} />
                <AvatarFallback>
                  {preview.lender.full_name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{preview.lender.full_name}</p>
                <p className="text-xs text-muted-foreground">Lender</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {[
                ["Principal", formatMoney(preview.principal_amount, preview.currency)],
                ["Total payable", formatMoney(preview.total_payable, preview.currency)],
                ["Lending date", preview.start_date],
                ["Purpose", preview.description],
                ["Interest", `${preview.interest_type}${preview.interest_value != null ? ` · ${preview.interest_value}` : ""}`],
                ["Repayment", preview.repayment_frequency],
                ["Expected completion", preview.expected_repayment_date || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-border/60 py-2">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="text-right font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Button className="flex-1" onClick={accept} disabled={pending}>
                Accept agreement
              </Button>
              <Button variant="outline" onClick={decline} disabled={pending}>
                Decline
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
