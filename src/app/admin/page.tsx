import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminCount } from "@/lib/firebase/queries";

export const instant = false;

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    users,
    agreements,
    active,
    completed,
    pending,
    transactions,
    pendingApprovals,
  ] = await Promise.all([
    adminCount("profiles"),
    adminCount("agreements"),
    adminCount("agreements", "status", "ACTIVE"),
    adminCount("agreements", "status", "COMPLETED"),
    adminCount("agreements", "status", "AWAITING_ACCEPTANCE"),
    adminCount("transactions"),
    adminCount("transactions", "approval_status", "PENDING_CONFIRMATION"),
  ]);

  const cards = [
    ["Total users", users],
    ["Total agreements", agreements],
    ["Active agreements", active],
    ["Completed agreements", completed],
    ["Pending agreements", pending],
    ["Total transactions", transactions],
    ["Pending approvals", pendingApprovals],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-display text-4xl">Admin</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Platform overview. Financial overrides are intentionally not available here.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label as string}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-metric text-3xl">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
