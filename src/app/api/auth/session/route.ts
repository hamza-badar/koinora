import { NextResponse } from "next/server";
import {
  getAdminAuth,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_MS,
} from "@/lib/firebase/admin";
import { syncProfileOnLogin } from "@/lib/firebase/auth";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    idToken?: string;
  } | null;

  if (!body?.idToken) {
    return NextResponse.json({ error: "idToken required" }, { status: 400 });
  }

  try {
    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(body.idToken);
    const sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });

    await syncProfileOnLogin({
      uid: decoded.uid,
      email: decoded.email ?? "",
      fullName:
        (decoded.name as string | undefined) ||
        decoded.email?.split("@")[0] ||
        "User",
      avatarUrl: (decoded.picture as string | undefined) ?? null,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_MS / 1000,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Session create failed", error);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
