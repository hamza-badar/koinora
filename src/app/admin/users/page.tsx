import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminListProfiles } from "@/lib/firebase/queries";
import { formatDisplayDate } from "@/lib/utils/dates";
import { humanizeEnum } from "@/lib/utils/labels";

export const instant = false;

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await adminListProfiles();

  return (
    <div className="space-y-6">
      <h1 className="text-display text-4xl">Users</h1>
      <div className="space-y-3">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader className="space-y-1">
              <CardTitle className="text-base">{user.full_name}</CardTitle>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {humanizeEnum(user.role)} · {humanizeEnum(user.account_status)} ·
              joined {formatDisplayDate(user.created_at)}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
