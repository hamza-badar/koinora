import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/50 bg-white/35 dark:bg-card/20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <Logo href="/" />
          <p className="max-w-xs text-sm font-medium leading-relaxed text-muted-foreground">
            {siteConfig.tagline}
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold tracking-tight text-muted-foreground">
          {[
            { href: "#overview", label: "Overview" },
            { href: "#how-it-works", label: "How it works" },
            { href: "/auth/login", label: "Sign in" },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-border/40 py-5 text-center text-xs font-medium tracking-wide text-muted-foreground">
        © 2026 {siteConfig.name}
      </div>
    </footer>
  );
}
