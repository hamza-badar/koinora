import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between md:px-6">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Every agreement. Every payment. In sync.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div className="space-y-2">
            <p className="font-medium text-foreground">Product</p>
            <Link href="#how-it-works" className="block text-muted-foreground hover:text-foreground">
              How it works
            </Link>
            <Link href="/auth/login" className="block text-muted-foreground hover:text-foreground">
              Sign in
            </Link>
          </div>
          <div className="space-y-2">
            <p className="font-medium text-foreground">Trust</p>
            <p className="text-muted-foreground">Mutual confirmation</p>
            <p className="text-muted-foreground">Encrypted sessions</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Koinora. Built for transparent peer lending.
      </div>
    </footer>
  );
}
