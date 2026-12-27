import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  getAdminAuth,
  getAdminDb,
  SESSION_COOKIE_NAME,
} from "@/lib/firebase/admin";
import { isAdminEmail } from "@/lib/security/admin";
import type { Profile, UserRole } from "@/types/database";

type SessionUser = { uid: string; email?: string };

/** Deduped per request — layout + page share one verify + profile fetch. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Firebase cookie verify uses Date.now(); opt out of prerender shell.
  await io();

  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!session) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(session, false);
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
});

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");
  return user;
}

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const user = await getSessionUser();
  if (!user) return null;

  const snap = await getAdminDb().collection("profiles").doc(user.uid).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...(snap.data() as Omit<Profile, "id">) };
});

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (profile.account_status !== "ACTIVE") {
    redirect("/auth/login?error=account_inactive");
  }
  return profile;
}

/**
 * Verify the session, then load profile and page data in parallel.
 * Cuts a serial Firestore round-trip on data-heavy screens.
 */
export async function requireProfileWithData<T>(
  load: (userId: string) => Promise<T>,
): Promise<{ profile: Profile; data: T }> {
  const user = await requireUser();
  const [profile, data] = await Promise.all([
    getCurrentProfile(),
    load(user.uid),
  ]);
  if (!profile) redirect("/auth/login");
  if (profile.account_status !== "ACTIVE") {
    redirect("/auth/login?error=account_inactive");
  }
  return { profile, data };
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "ADMIN") redirect("/dashboard");
  return profile;
}

/**
 * Creates/updates profile after Google login.
 * ADMIN is assigned only when email matches ADMIN_EMAIL.
 */
export async function syncProfileOnLogin(input: {
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
}): Promise<Profile> {
  const db = getAdminDb();
  const ref = db.collection("profiles").doc(input.uid);
  const existing = await ref.get();
  const email = input.email.toLowerCase();
  const nextRole: UserRole = isAdminEmail(email) ? "ADMIN" : "USER";
  const now = new Date().toISOString();

  const base = {
    full_name: input.fullName || email.split("@")[0] || "User",
    email,
    avatar_url: input.avatarUrl,
    role: nextRole,
    account_status: "ACTIVE" as const,
    preferred_currency: existing.data()?.preferred_currency ?? "INR",
    email_notifications: existing.data()?.email_notifications ?? true,
    in_app_notifications: existing.data()?.in_app_notifications ?? true,
    updated_at: now,
    last_login_at: now,
  };

  if (!existing.exists) {
    await ref.set({
      ...base,
      created_at: now,
    });
  } else {
    await ref.set(base, { merge: true });
  }

  const snap = await ref.get();
  return { id: snap.id, ...(snap.data() as Omit<Profile, "id">) };
}
