"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agreements", label: "Agreements", icon: FileText },
  { href: "/agreements/new", label: "New agreement", icon: PlusCircle },
  { href: "/approvals", label: "Approvals", icon: ShieldCheck },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/profile", label: "Profile", icon: User },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground glow-nav"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

type DashboardShellProps = {
  children: React.ReactNode;
  userName?: string | null;
  signOutAction: () => Promise<void>;
};

export function DashboardShell({ children, userName, signOutAction }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const initials = (userName?.trim() || "U").slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Logo href="/dashboard" />
        </div>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <NavLinks />
          <div className="mt-auto space-y-3">
            <Separator />
            <form action={signOutAction}>
              <Button type="submit" variant="ghost" className="w-full justify-start gap-3">
                <LogOut className="size-4" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
          <MobileNav open={mobileOpen} setOpen={setMobileOpen} signOutAction={signOutAction} />
          <p className="truncate text-sm text-muted-foreground lg:hidden">
            <span className="font-medium text-foreground">Koinora</span> workspace
          </p>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Avatar className="size-8 border border-border">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function MobileNav({
  open,
  setOpen,
  signOutAction,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  signOutAction: () => Promise<void>;
}) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="lg:hidden">
          <Menu className="size-4" />
          <span className="sr-only">Open sidebar</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(100vw-2rem,18rem)] bg-sidebar p-0">
        <SheetHeader className="border-b border-sidebar-border px-5 py-4 text-left">
          <SheetTitle>
            <Logo href="/dashboard" variant="full" />
          </SheetTitle>
        </SheetHeader>
        <div className="flex h-[calc(100%-4rem)] flex-col p-4">
          <NavLinks onNavigate={() => setOpen(false)} />
          <form action={signOutAction} className="mt-auto pt-4">
            <Button type="submit" variant="ghost" className="w-full justify-start gap-3">
              <LogOut className="size-4" />
              Sign out
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}