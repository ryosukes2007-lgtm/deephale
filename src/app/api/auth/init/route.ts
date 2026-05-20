import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { USER_COOKIE } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const displayName =
    typeof body.displayName === "string" ? body.displayName.slice(0, 32) : undefined;

  const user = await prisma.user.create({
    data: { displayName: displayName ?? null },
  });

  const res = NextResponse.json({ userId: user.id, displayName: user.displayName });
  res.cookies.set(USER_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
