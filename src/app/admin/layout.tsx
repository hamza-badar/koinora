export const instant = false;

import Link from "next/link";
import { requireAdmin } from "@/lib/firebase/auth";
import { Logo } from "@/components/shared/logo";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  const links = [
    ["/admin", "Overview"],
    ["/admin/users", "Users"],
    ["/admin/agreements", "Agreements"],
    ["/admin/transactions", "Transactions"],
    ["/admin/ai-activity", "AI activity"],
    ["/admin/audit-logs", "Audit logs"],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <Logo href="/admin" />
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            Back to app
          </Link>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-4 pb-3 text-sm md:px-6">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-muted-foreground hover:text-foreground">
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
