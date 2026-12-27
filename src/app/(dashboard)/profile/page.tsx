import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/lib/firebase/auth";
import { formatDisplayDateTime } from "@/lib/utils/dates";
import { humanizeEnum } from "@/lib/utils/labels";

export const instant = false;

export default async function ProfilePage() {
  const profile = await requireProfile();
  const displayName = profile.full_name?.trim() || profile.email || "User";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "U";

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
      <Card>
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profile.avatar_url ?? undefined} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle>{displayName}</CardTitle>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Status: {humanizeEnum(profile.account_status)}</p>
          <p>Preferred currency: {profile.preferred_currency}</p>
          <p>
            Last login:{" "}
            {profile.last_login_at
              ? formatDisplayDateTime(profile.last_login_at)
              : "—"}
          </p>
          <p>Member since: {formatDisplayDateTime(profile.created_at)}</p>
        </CardContent>
      </Card>
    </div>
  );
}
