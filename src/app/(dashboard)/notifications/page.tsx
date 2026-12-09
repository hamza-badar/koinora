import { markAllNotificationsRead } from "./actions";
import { MarkReadButton } from "@/components/notifications/mark-read-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/firebase/auth";
import { getNotificationsForUser } from "@/lib/firebase/queries";
import { formatRelative } from "@/lib/utils/dates";

export const instant = false;

export default async function NotificationsPage() {
  const profile = await requireProfile();
  const notifications = await getNotificationsForUser(profile.id);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-display text-4xl">Notifications</h1>
          <p className="mt-2 font-medium text-muted-foreground">
            Agreement and transaction events.
          </p>
        </div>
        <form action={markAllNotificationsRead}>
          <Button type="submit" variant="outline">
            Mark all as read
          </Button>
        </form>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <Card key={n.id} className={n.read_at ? "opacity-70" : undefined}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">{n.title}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatRelative(n.created_at)}
                </p>
              </div>
              {!n.read_at ? <MarkReadButton id={n.id} /> : null}
            </CardHeader>
            <CardContent />
          </Card>
        ))}
        {!notifications.length ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No notifications yet.
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
