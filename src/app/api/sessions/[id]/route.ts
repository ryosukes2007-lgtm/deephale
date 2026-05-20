import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeOverallPercentWithPulse } from "@/lib/scoring";
import { requireUser } from "@/lib/session";

type Params = { params: Promise<{ id: string }> };

function clampBpm(n: unknown): number | null {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v) || v < 40 || v > 200) return null;
  return v;
}

export async function GET(_req: Request, { params }: Params) {
  const user = await requireUser();
  const { id } = await params;
  const session = await prisma.meditationSession.findFirst({
    where: { id, userId: user.id },
  });
  if (!session) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ session });
}

export async function PATCH(req: Request, { params }: Params) {
  const user = await requireUser();
  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.meditationSession.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const actualSeconds =
    body.actualSeconds !== undefined ? Number(body.actualSeconds) : existing.actualSeconds;

  const isComplete = body.complete === true;
  let depthPercent = existing.depthPercent;
  let relaxationLevel = existing.relaxationLevel;
  let stressReduction = existing.stressReduction;
  let overallPercent = existing.overallPercent;

  let baselineBpm = existing.baselineBpm;
  let baselineSkipped = existing.baselineSkipped;
  let baselineMeasuredAt = existing.baselineMeasuredAt;
  let afterBpm = existing.afterBpm;
  let afterSkipped = existing.afterSkipped;
  let afterMeasuredAt = existing.afterMeasuredAt;

  if (body.baselineSkipped === true) {
    baselineSkipped = true;
    baselineBpm = null;
    baselineMeasuredAt = null;
  } else if (body.baselineBpm !== undefined && body.baselineBpm !== null) {
    const b = clampBpm(body.baselineBpm);
    if (b !== null) {
      baselineBpm = b;
      baselineSkipped = false;
      baselineMeasuredAt = new Date();
    }
  }

  if (body.afterSkipped === true) {
    afterSkipped = true;
    afterBpm = null;
    afterMeasuredAt = null;
  } else if (body.afterBpm !== undefined && body.afterBpm !== null) {
    const b = clampBpm(body.afterBpm);
    if (b !== null) {
      afterBpm = b;
      afterSkipped = false;
      afterMeasuredAt = new Date();
    }
  }

  if (isComplete) {
    depthPercent = Math.min(100, Math.max(0, Number(body.depthPercent ?? 50)));
    relaxationLevel = Math.min(5, Math.max(1, Number(body.relaxationLevel ?? 3)));
    stressReduction = Math.min(5, Math.max(1, Number(body.stressReduction ?? 3)));
    const { overall } = computeOverallPercentWithPulse(
      depthPercent,
      relaxationLevel,
      stressReduction,
      baselineBpm,
      afterBpm
    );
    overallPercent = overall;
  }

  const session = await prisma.meditationSession.update({
    where: { id },
    data: {
      actualSeconds,
      depthPercent,
      relaxationLevel,
      stressReduction,
      overallPercent,
      baselineBpm,
      baselineSkipped,
      baselineMeasuredAt,
      afterBpm,
      afterSkipped,
      afterMeasuredAt,
      completedAt: isComplete ? new Date() : existing.completedAt,
    },
  });

  return NextResponse.json({ session });
}
