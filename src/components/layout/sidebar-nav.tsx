"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Bell,
  Settings,
  User,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agreements", label: "Agreements", icon: FileText },
  { href: "/approvals", label: "Approvals", icon: CheckSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/profile", label: "Profile", icon: User },
];

export function SidebarNav({
  isAdmin = false,
  onNavigate,
}: {
  isAdmin?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3 py-2">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold tracking-tight text-muted-foreground transition hover:bg-sidebar-accent hover:text-foreground",
              active && "bg-primary/10 text-primary",
            )}
          >
            <Icon className="h-4 w-4" />
            {link.label}
          </Link>
        );
      })}
      {isAdmin ? (
        <Link
          href="/admin"
          onClick={onNavigate}
          className={cn(
            "mt-3 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold tracking-tight text-muted-foreground transition hover:bg-sidebar-accent hover:text-foreground",
            pathname.startsWith("/admin") && "bg-primary/10 text-primary",
          )}
        >
          <Shield className="h-4 w-4" />
          Admin
        </Link>
      ) : null}
    </nav>
  );
}
