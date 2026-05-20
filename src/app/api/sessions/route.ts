import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser();
  const sessions = await prisma.meditationSession.findMany({
    where: { userId: user.id, completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ sessions });
}

export async function POST(req: Request) {
  const user = await requireUser();
  const body = await req.json();
  const plannedMinutes =
    body.plannedMinutes === null || body.plannedMinutes === undefined
      ? null
      : Number(body.plannedMinutes);

  const session = await prisma.meditationSession.create({
    data: {
      userId: user.id,
      plannedMinutes: plannedMinutes ?? null,
    },
  });

  return NextResponse.json({ session });
}
