"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { LogoMark } from "@/components/shared/logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginPanel() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const next = searchParams.get("next") ?? "/dashboard";

  return (
    <Card className="w-full max-w-md border-white/60 bg-white/85 dark:border-white/10">
      <CardHeader className="space-y-4 text-center">
        <div className="mx-auto">
          <LogoMark className="h-12 w-12" />
        </div>
        <div>
          <p className="text-label mb-2">Koinora</p>
          <CardTitle className="text-display text-3xl">Welcome back</CardTitle>
          <CardDescription className="mt-2 text-base font-medium">
            Sign in with Google to access your agreements and ledger.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error === "account_inactive" ? (
          <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-sm font-medium text-destructive">
            Your account is inactive. Contact support if you believe this is a mistake.
          </p>
        ) : null}
        <GoogleSignInButton next={next} />
        <p className="text-center text-xs font-medium leading-relaxed text-muted-foreground">
          By continuing you agree to keep lending records accurate and mutually
          verify transactions.{" "}
          <Link href="/" className="text-primary hover:underline">
            Learn more
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
