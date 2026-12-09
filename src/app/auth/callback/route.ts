import { NextResponse } from "next/server";

/** Firebase uses client popup + /api/auth/session. Keep route for old bookmarks. */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/auth/login`);
}
