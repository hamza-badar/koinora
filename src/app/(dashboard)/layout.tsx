import { Suspense } from "react";
import { io } from "next/cache";
import { AppShell } from "@/components/layout/app-shell";
import { requireProfile } from "@/lib/firebase/auth";
import { getUnreadNotificationCount } from "@/lib/firebase/queries";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

async function DashboardShell({ children }: { children: React.ReactNode }) {
  // Defer before Firebase session verify (uses Date.now under Partial Prefetching).
  await io();
  const profile = await requireProfile();
  const unreadCount = await getUnreadNotificationCount(profile.id);

  return (
    <AppShell
      profile={{
        full_name: profile.full_name,
        email: profile.email,
        avatar_url: profile.avatar_url,
        role: profile.role,
      }}
      unreadCount={unreadCount}
    >
      {children}
    </AppShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-8">
          <div className="w-full max-w-md space-y-3">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
