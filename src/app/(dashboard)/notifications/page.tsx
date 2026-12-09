import { markAllNotificationsRead } from "./actions";
import { NotificationList } from "@/components/notifications/notification-list";
import { Button } from "@/components/ui/button";
import { requireProfile } from "@/lib/firebase/auth";
import { getNotificationsForUser } from "@/lib/firebase/queries";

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

      <NotificationList notifications={notifications} />
    </div>
  );
}
