import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function OnboardingCards() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-label mb-3">Get started</p>
        <h1 className="text-display text-4xl sm:text-5xl">
          Let&apos;s get your money in sync.
        </h1>
        <p className="mt-3 max-w-xl font-medium text-muted-foreground">
          Choose how you want to start your first agreement.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/agreements/new?role=lender" className="group">
          <Card className="h-full transition group-hover:border-primary/40 dark:group-hover:glow-card-selected">
            <CardHeader>
              <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ArrowDownLeft className="h-5 w-5" />
              </div>
              <CardTitle>I am going to receive</CardTitle>
              <CardDescription>
                Someone owes you money? Create an agreement and invite them to
                confirm it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button>Create agreement</Button>
            </CardContent>
          </Card>
        </Link>

        <Link href="/agreements/join" className="group">
          <Card className="h-full border-dashed transition group-hover:border-primary/40 dark:bg-elevated/40 dark:group-hover:glow-card-selected">
            <CardHeader>
              <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
                <ArrowUpRight className="h-5 w-5" />
              </div>
              <CardTitle>I am going to send</CardTitle>
              <CardDescription>
                Someone has lent you money? Enter their invitation code and
                confirm the agreement.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary">Enter invitation</Button>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        <Button asChild variant="ghost">
          <Link href="/agreements">View past agreements</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/#how-it-works">Learn how Koinora works</Link>
        </Button>
      </div>
    </div>
  );
}
