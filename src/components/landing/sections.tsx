"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Handshake,
  Sparkles,
  LineChart,
  Link2,
  BadgeCheck,
  ScanText,
  Lock,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function Section({
  id,
  eyebrow,
  title,
  body,
  icon: Icon,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20"
    >
      <div className="max-w-2xl">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {body}
        </p>
      </div>
    </motion.section>
  );
}

export function LandingSections() {
  return (
    <>
      <Section
        eyebrow="Product overview"
        title="A shared ledger for real-world lending."
        body="Koinora gives lenders and borrowers one mutually verified record of principal, repayments, outstanding balances, and confirmation status — so money conversations stay factual."
        icon={Handshake}
      />

      <section
        id="how-it-works"
        className="border-y border-border bg-muted/40 dark:bg-elevated/40"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
          <h2 className="text-3xl font-semibold tracking-tight">How Koinora works</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Four steps from handshake to settled balance — with mutual confirmation at every money movement.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              {
                step: "01",
                title: "Create an agreement",
                body: "Enter principal, currency, dates, and optional interest. Review totals before inviting.",
              },
              {
                step: "02",
                title: "Invite the other party",
                body: "Share a secure invitation link or code. Nothing activates until they accept.",
              },
              {
                step: "03",
                title: "Verify payments together",
                body: "Either side records a transfer. The other confirms before balances move.",
              },
              {
                step: "04",
                title: "Track to completion",
                body: "Watch progress, forecast remaining time, and close the agreement when settled.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-border bg-card p-5">
                <p className="text-xs font-semibold tracking-wider text-primary">{item.step}</p>
                <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section
        eyebrow="Create an agreement"
        title="Capture the terms once. Keep them shared forever."
        body="Principal, currency, lending date, repayment frequency, and interest rules are stored with deterministic total-payable calculations — never floating-point guesswork."
        icon={Link2}
      />

      <Section
        eyebrow="Invite the other party"
        title="Unguessable invitations. Single acceptance."
        body="Invitation tokens are hashed at rest, expire automatically, and cannot be self-accepted. Share via link, code, WhatsApp, or optional email."
        icon={BadgeCheck}
      />

      <Section
        eyebrow="Verify payments together"
        title="No silent balance changes."
        body="Every balance-affecting transaction starts as pending confirmation. The counterparty approves or rejects. Creators cannot approve their own entries."
        icon={ShieldCheck}
      />

      <Section
        eyebrow="Track repayment progress"
        title="Identical numbers for both sides."
        body="Outstanding balances are derived from a confirmed financial ledger. Progress bars, timelines, and summaries stay synchronized for lender and borrower."
        icon={LineChart}
      />

      <Section
        eyebrow="AI-powered screenshot extraction"
        title="Gemini reads the screenshot. You stay in control."
        body="Upload a payment screenshot and Gemini extracts amount, date, UTR, and more into an editable review form. AI never updates balances or auto-approves payments."
        icon={ScanText}
      />

      <Section
        eyebrow="Smart repayment predictions"
        title="Deterministic forecasts from confirmed history."
        body="Conservative, expected, and optimistic scenarios are calculated from real repayment patterns — with clear confidence and a no-guarantee disclaimer."
        icon={Sparkles}
      />

      <Section
        eyebrow="Security and privacy"
        title="Built like a fintech product, not a spreadsheet."
        body="Supabase Auth, Row Level Security, hashed invitation tokens, private screenshot storage, server-only secrets, and immutable audit logs protect every agreement."
        icon={Lock}
      />

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <h2 className="text-3xl font-semibold tracking-tight">FAQ</h2>
        <Accordion type="single" collapsible className="mt-8 max-w-3xl">
          {[
            {
              q: "Does Koinora move money?",
              a: "No. Koinora tracks and mutually verifies lending agreements and repayments. Actual transfers happen in your bank or UPI apps.",
            },
            {
              q: "When do balances update?",
              a: "Only after the other party confirms a pending transaction. Pending and rejected entries never change outstanding balances.",
            },
            {
              q: "Is AI proof of payment?",
              a: "Never. Screenshot extraction is an assistant for data entry. Humans review fields, and counterparties still confirm.",
            },
            {
              q: "Who can see my agreements?",
              a: "Only the lender and borrower on that agreement — plus a configured platform admin for support/audit purposes.",
            },
          ].map((item, index) => (
            <AccordionItem key={item.q} value={`item-${index}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
