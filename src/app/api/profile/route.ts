import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser();
  return NextResponse.json({
    id: user.id,
    displayName: user.displayName,
    createdAt: user.createdAt,
  });
}

export async function PATCH(req: Request) {
  const user = await requireUser();
  const body = await req.json();
  const displayName =
    typeof body.displayName === "string" ? body.displayName.slice(0, 32) : user.displayName;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { displayName },
  });

  return NextResponse.json({
    id: updated.id,
    displayName: updated.displayName,
  });
}
