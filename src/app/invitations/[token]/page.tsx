import { redirect } from "next/navigation";
import { JoinInvitationForm } from "@/components/agreements/join-invitation-form";
import { getSessionUser } from "@/lib/firebase/auth";
import { Logo } from "@/components/shared/logo";

export const instant = false;

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const user = await getSessionUser();

  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/invitations/${token}`)}`);
  }

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto mb-8 max-w-xl">
        <Logo href="/dashboard" />
      </div>
      <JoinInvitationForm initialToken={token} />
    </div>
  );
}
