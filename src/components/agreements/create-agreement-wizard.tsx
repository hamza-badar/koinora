"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createLendingAgreement, sendAgreementInviteEmail } from "@/app/(dashboard)/agreements/actions";
import { computeTotalPayable } from "@/lib/calculations/interest";
import { formatMoney } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { InterestType, RepaymentFrequency, CurrencyCode } from "@/types/enums";
import { humanizeEnum } from "@/lib/utils/labels";

type FormState = {
  principal_amount: string;
  currency: CurrencyCode;
  start_date: string;
  description: string;
  expected_repayment_date: string;
  repayment_frequency: RepaymentFrequency;
  interest_type: InterestType;
  interest_value: string;
  notes: string;
};

const initial: FormState = {
  principal_amount: "",
  currency: "INR",
  start_date: new Date().toISOString().slice(0, 10),
  description: "",
  expected_repayment_date: "",
  repayment_frequency: "FLEXIBLE",
  interest_type: "NONE",
  interest_value: "",
  notes: "",
};

export function CreateAgreementWizard() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<FormState>(initial);
  const [inviteEmail, setInviteEmail] = useState("");
  const [result, setResult] = useState<{
    agreementId: string;
    invitationToken: string;
    invitationCode: string;
    inviteUrl: string;
  } | null>(null);
  const [pending, startTransition] = useTransition();

  const principal = Number(form.principal_amount || 0);
  const interestValue =
    form.interest_type === "NONE" ? null : Number(form.interest_value || 0);
  const totalPayable = useMemo(() => {
    try {
      if (!principal) return 0;
      return computeTotalPayable(principal, form.interest_type, interestValue);
    } catch {
      return 0;
    }
  }, [principal, form.interest_type, interestValue]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    startTransition(async () => {
      const response = await createLendingAgreement({
        principal_amount: principal,
        currency: form.currency,
        start_date: form.start_date,
        description: form.description,
        expected_repayment_date: form.expected_repayment_date || null,
        repayment_frequency: form.repayment_frequency,
        interest_type: form.interest_type,
        interest_value: interestValue,
        notes: form.notes || null,
      });

      if (!response.ok) {
        toast.error(response.error);
        return;
      }

      setResult(response);
      setStep(3);
      toast.success("Agreement invitation ready");
    });
  }

  async function copy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  }

  async function shareWhatsApp() {
    if (!result) return;
    const text = encodeURIComponent(
      `You're invited to a Koinora lending agreement.\nCode: ${result.invitationCode}\n${result.inviteUrl}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  async function nativeShare() {
    if (!result || !navigator.share) return;
    await navigator.share({
      title: "Koinora invitation",
      text: `Join my lending agreement on Koinora. Code: ${result.invitationCode}`,
      url: result.inviteUrl,
    });
  }

  function sendEmail() {
    if (!result || !inviteEmail) return;
    startTransition(async () => {
      const res = await sendAgreementInviteEmail({
        agreementId: result.agreementId,
        email: inviteEmail,
        inviteUrl: result.inviteUrl,
      });
      if (!res.ok) toast.error(res.error);
      else toast.success("Invitation email queued");
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">New agreement</h1>
        <p className="mt-1 text-muted-foreground">
          Step {step} of 3 · You are creating this as the lender.
        </p>
      </div>

      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Agreement information</CardTitle>
            <CardDescription>
              Enter the lending terms. Totals are calculated deterministically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="principal">Principal amount</Label>
                <Input
                  id="principal"
                  inputMode="decimal"
                  value={form.principal_amount}
                  onChange={(e) => update("principal_amount", e.target.value)}
                  placeholder="100000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={form.currency}
                  onChange={(e) =>
                    update("currency", e.target.value as CurrencyCode)
                  }
                >
                  {["INR", "USD", "EUR", "GBP", "AED"].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start">Lending date</Label>
                <DatePicker
                  id="start"
                  value={form.start_date}
                  onChange={(value) => update("start_date", value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expected">Expected repayment date</Label>
                <DatePicker
                  id="expected"
                  value={form.expected_repayment_date}
                  onChange={(value) =>
                    update("expected_repayment_date", value)
                  }
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description / purpose</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Personal loan for education fees"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Repayment frequency</Label>
                <select
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={form.repayment_frequency}
                  onChange={(e) =>
                    update(
                      "repayment_frequency",
                      e.target.value as RepaymentFrequency,
                    )
                  }
                >
                  {[
                    "ONE_TIME",
                    "WEEKLY",
                    "BIWEEKLY",
                    "MONTHLY",
                    "QUARTERLY",
                    "FLEXIBLE",
                  ].map((f) => (
                    <option key={f} value={f}>
                      {humanizeEnum(f)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Interest type</Label>
                <select
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  value={form.interest_type}
                  onChange={(e) =>
                    update("interest_type", e.target.value as InterestType)
                  }
                >
                  {["NONE", "FIXED_AMOUNT", "PERCENTAGE"].map((t) => (
                    <option key={t} value={t}>
                      {humanizeEnum(t)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {form.interest_type !== "NONE" ? (
              <div className="space-y-2">
                <Label htmlFor="interest">Interest value</Label>
                <Input
                  id="interest"
                  inputMode="decimal"
                  value={form.interest_value}
                  onChange={(e) => update("interest_value", e.target.value)}
                  placeholder={
                    form.interest_type === "PERCENTAGE" ? "10" : "2500"
                  }
                />
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
              />
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
              Total payable:{" "}
              <span className="font-semibold">
                {formatMoney(totalPayable, form.currency)}
              </span>
            </div>

            <Button
              className="w-full"
              onClick={() => setStep(2)}
              disabled={!principal || form.description.trim().length < 3}
            >
              Review agreement
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>Review</CardTitle>
            <CardDescription>Confirm before generating the invitation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              ["Amount", formatMoney(principal, form.currency)],
              ["Currency", form.currency],
              ["Lending date", form.start_date],
              ["Repayment frequency", humanizeEnum(form.repayment_frequency)],
              [
                "Interest",
                `${humanizeEnum(form.interest_type)}${
                  interestValue != null ? ` · ${interestValue}` : ""
                }`,
              ],
              ["Total payable", formatMoney(totalPayable, form.currency)],
              ["Expected repayment", form.expected_repayment_date || "—"],
              ["Purpose", form.description],
              ["Notes", form.notes || "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-border/70 py-2">
                <span className="text-muted-foreground">{label}</span>
                <span className="text-right font-medium">{value}</span>
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setStep(1)}>
                Edit
              </Button>
              <Button className="flex-1" onClick={submit} disabled={pending}>
                {pending ? "Creating…" : "Create agreement"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 && result ? (
        <Card className="dark:glow-card-selected">
          <CardHeader>
            <CardTitle>Your agreement invitation is ready.</CardTitle>
            <CardDescription>
              Share the code or link. The agreement stays awaiting acceptance
              until the borrower confirms.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">Invitation code</p>
              <p className="mt-1 font-mono text-lg font-semibold tracking-wide">
                {result.invitationCode}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">Invitation link</p>
              <p className="mt-1 break-all text-sm">{result.inviteUrl}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => copy(result.invitationCode, "Code")}
              >
                Copy code
              </Button>
              <Button
                variant="secondary"
                onClick={() => copy(result.inviteUrl, "Link")}
              >
                Copy link
              </Button>
              <Button variant="secondary" onClick={shareWhatsApp}>
                WhatsApp
              </Button>
              {"share" in navigator ? (
                <Button variant="secondary" onClick={nativeShare}>
                  Share
                </Button>
              ) : null}
            </div>
            <div className="space-y-2 border-t border-border pt-4">
              <Label htmlFor="invite-email">Invite by email (optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="borrower@email.com"
                />
                <Button onClick={sendEmail} disabled={pending || !inviteEmail}>
                  Send
                </Button>
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => router.push(`/agreements/${result.agreementId}`)}
            >
              Open agreement
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
