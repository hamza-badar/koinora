import { getUnreadNotificationCount } from "@/lib/firebase/queries";

export async function UnreadBadge({ userId }: { userId: string }) {
  const count = await getUnreadNotificationCount(userId);
  if (count <= 0) return null;

  return (
    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
  );
}
