import { NextResponse } from "next/server";
import { accessToken, COOKIE_NAME, passwordMatches } from "@/app/auth";

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string };
  if (!password || !passwordMatches(password)) {
    return NextResponse.json({ error: "Napačno geslo." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, accessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 14,
    path: "/",
  });
  return response;
}
