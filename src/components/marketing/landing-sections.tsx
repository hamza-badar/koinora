"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain,
  FileSearch,
  Handshake,
  LineChart,
  Lock,
  Mail,
  Shield,
  Sparkles,
  UserCheck,
  Wallet,
} from "lucide-react";
import { ProductPreview } from "@/components/marketing/product-preview";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.45 },
};

const steps = [
  {
    id: "create",
    title: "Create agreement",
    description: "Define amounts, interest, schedule, and parties in a structured record both sides can trust.",
    icon: Handshake,
  },
  {
    id: "invite",
    title: "Invite the other party",
    description: "Send a secure invitation link so your counterparty reviews terms before anything goes live.",
    icon: Mail,
  },
  {
    id: "verify",
    title: "Verify together",
    description: "Both parties confirm the ledger. Changes stay visible — no silent edits behind the scenes.",
    icon: UserCheck,
  },
  {
    id: "track",
    title: "Track every payment",
    description: "Log repayments, approvals, and balance changes with a timeline you can export anytime.",
    icon: Wallet,
  },
];

const faqs = [
  {
    q: "Is Koinora a lender?",
    a: "No. Koinora is infrastructure for people who already have an agreement. We help you document, verify, and stay aligned — we never move money on your behalf.",
  },
  {
    q: "Can I use it for informal loans between friends?",
    a: "Yes. It is built for personal and small-business agreements where clarity matters as much as the relationship.",
  },
  {
    q: "What does AI extraction do?",
    a: "Upload notes or messages and Koinora suggests structured fields — amounts, dates, rates — so you spend less time retyping and more time confirming together.",
  },
  {
    q: "How do predictions work?",
    a: "Forecasts use your confirmed schedule and recorded payments to project payoff timing and interest — always labeled as estimates, never guarantees.",
  },
];

export function LandingSections() {
  return (
  <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-atmosphere" />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-28">
          <motion.div {...fadeUp}>
            <p className="text-label mb-5 text-primary">Every agreement · in sync</p>
            <h1 className="text-display text-balance text-5xl sm:text-6xl lg:text-[4.25rem] lg:leading-[0.95]">
              Your money deserves clarity.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg font-medium leading-relaxed text-muted-foreground">
              Track every loan, repayment, and financial agreement in one calm place — verified by both sides.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg">
                <Link href="/auth/login">Get Started with Google</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#how-it-works">See How It Works</Link>
              </Button>
            </div>
          </motion.div>
          <ProductPreview />
        </div>
      </section>

      <section id="overview" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="max-w-2xl">
            <p className="text-label mb-3">Product</p>
            <h2 className="text-display text-4xl sm:text-5xl">One ledger. Two perspectives.</h2>
            <p className="mt-4 text-lg font-medium leading-relaxed text-muted-foreground">
              Stop reconciling screenshots. Koinora is the shared source of truth for who owes what and what remains.
            </p>
          </motion.div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Transparent by design",
                desc: "Every adjustment is attributed, timestamped, and visible to both parties.",
                icon: Shield,
              },
              {
                title: "Built for real agreements",
                desc: "Personal loans and vendor terms — structured without feeling corporate.",
                icon: FileSearch,
              },
              {
                title: "Calm, not noisy",
                desc: "Approvals when something needs you — not constant pings.",
                icon: Sparkles,
              },
            ].map((item, i) => (
              <motion.div key={item.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.05 }}>
                <div className="h-full rounded-[1.5rem] bg-white/55 p-6 dark:bg-card/70">
                  <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <item.icon className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white/40 py-20 dark:bg-card/30 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="max-w-2xl">
            <p className="text-label mb-3">Workflow</p>
            <h2 className="text-display text-4xl sm:text-5xl">How it works</h2>
            <p className="mt-4 text-lg font-medium text-muted-foreground">
              From handshake to payoff — four steps that keep both sides aligned.
            </p>
          </motion.div>
          <motion.ol {...fadeUp} className="mt-12 grid gap-6 md:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.id} id={step.id === "create" ? "create-agreement" : step.id}>
                <div className="h-full rounded-[1.5rem] bg-background/70 p-6 dark:bg-card/60">
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-label mb-2 text-primary">Step {index + 1}</p>
                      <h3 className="text-xl font-bold tracking-tight">{step.title}</h3>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </motion.ol>
        </div>
      </section>

      <section id="ai-extraction" className="border-b border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <motion.div {...fadeUp}>
            <Badge className="mb-3" variant="outline">
              AI extraction
            </Badge>
            <h2 className="text-display text-4xl">Turn screenshots into structured terms</h2>
            <p className="mt-3 text-muted-foreground">
              Paste or upload conversation snippets and Koinora proposes fields for review. You stay in control — nothing posts without mutual confirmation.
            </p>
          </motion.div>
          <motion.div {...fadeUp}>
            <Card className="glow-primary border-primary/25">
              <CardContent className="space-y-3 p-6 font-mono text-xs sm:text-sm">
                <p className="text-muted-foreground">Input · voice memo transcript</p>
                <p className="rounded-lg border border-border bg-muted/40 p-3 leading-relaxed">
                  {`"I'll cover the camera gear — twelve four, paid back over 18 months at 4%..."`}
                </p>
                <p className="text-primary">Suggested · principal $12,400 · 4.0% APR · 18 mo schedule</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="predictions" className="border-b border-border bg-muted/20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex items-center gap-2 text-primary">
                <LineChart className="size-5" />
                <span className="text-sm font-medium">Predictions</span>
              </div>
              <h2 className="text-display text-4xl">Forecasts grounded in your ledger</h2>
              <p className="mt-3 text-muted-foreground">
                See projected payoff dates, interest accumulation, and cash-flow timing using confirmed data — not generic calculators.
              </p>
            </div>
            <Card className="w-full max-w-sm border-primary/20 lg:shrink-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Payoff outlook</CardTitle>
                <CardDescription>Based on 68% repaid · on schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-metric text-4xl">Sep 18, 2026</p>
                <p className="mt-1 text-sm text-muted-foreground">±12 days confidence band</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="security" className="border-b border-border py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-primary">
                <Lock className="size-5" />
                <span className="text-sm font-medium">Security</span>
              </div>
              <h2 className="text-display text-4xl">Serious about trust</h2>
              <p className="mt-3 text-muted-foreground">
                Google sign-in, server-side session checks, rate limits on sensitive actions, and role-aware admin tools. Your agreement data stays scoped to participants.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <Brain className="mt-0.5 size-4 shrink-0 text-primary" />
                  AI runs on extraction tasks — not on silently changing balances.
                </li>
                <li className="flex gap-2">
                  <Shield className="mt-0.5 size-4 shrink-0 text-primary" />
                  Invitation tokens are hashed; inactive accounts cannot access dashboards.
                </li>
              </ul>
            </div>
            <Card className="border-border/80 bg-gradient-to-br from-card to-muted/40">
              <CardContent className="space-y-4 p-6">
                {["OAuth via Google", "Row-level access on profiles", "Audit-friendly timelines"].map((line) => (
                  <div key={line} className="flex items-center justify-between rounded-lg border border-border/80 px-3 py-2 text-sm">
                    <span>{line}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">Enabled</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="faq" className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center">
            <h2 className="text-display text-4xl">FAQ</h2>
            <p className="mt-2 text-muted-foreground">Straight answers before you invite someone in.</p>
          </motion.div>
          <motion.div {...fadeUp} className="mt-8">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq) => (
                <AccordionItem key={faq.q} value={faq.q}>
                  <AccordionTrigger>{faq.q}</AccordionTrigger>
                  <AccordionContent>{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
          <motion.div {...fadeUp} className="mt-10 text-center">
            <Button asChild size="lg">
              <Link href="/auth/login">Get Started with Google</Link>
            </Button>
          </motion.div>
        </div>
      </section>
  </>
  );
}