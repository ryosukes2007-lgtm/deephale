import { NextResponse } from "next/server";
import { getUserStats } from "@/lib/stats";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser();
  const stats = await getUserStats(user.id);
  return NextResponse.json(stats);
}
