import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { UnreadBadge } from "@/components/layout/unread-badge";
import { requireProfile } from "@/lib/firebase/auth";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();

  return (
    <AppShell
      profile={{
        full_name: profile.full_name,
        email: profile.email,
        avatar_url: profile.avatar_url,
        role: profile.role,
      }}
      unreadBadge={
        <Suspense fallback={null}>
          <UnreadBadge userId={profile.id} />
        </Suspense>
      }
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
