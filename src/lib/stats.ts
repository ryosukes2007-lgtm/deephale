import { prisma } from "./prisma";
import {
  buildDailyChart,
  buildDayStrip,
  buildPulseHistory,
  isStreakAtRisk,
} from "./chart-data";
import { buildConditionReport, type ConditionReport } from "./insights";
import { computeStreak } from "./scoring";

export async function getUserStats(userId: string) {
  const sessions = await prisma.meditationSession.findMany({
    where: { userId, completedAt: { not: null }, overallPercent: { not: null } },
    orderBy: { completedAt: "desc" },
  });

  const completedDates = sessions
    .map((s) => s.completedAt)
    .filter((d): d is Date => d !== null);

  const streak = computeStreak(completedDates);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todaySessions = sessions.filter(
    (s) => s.completedAt && s.completedAt >= todayStart
  );

  const todayOverall =
    todaySessions.length > 0
      ? Math.round(
          todaySessions.reduce((sum, s) => sum + (s.overallPercent ?? 0), 0) /
            todaySessions.length
        )
      : null;

  const recentOverall =
    sessions.length > 0
      ? Math.round(
          sessions
            .slice(0, 7)
            .reduce((sum, s) => sum + (s.overallPercent ?? 0), 0) /
            Math.min(7, sessions.length)
        )
      : null;

  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);
  const weekSessions = sessions.filter(
    (s) => s.completedAt && s.completedAt >= weekStart
  );
  const weekAverage =
    weekSessions.length > 0
      ? Math.round(
          weekSessions.reduce((sum, s) => sum + (s.overallPercent ?? 0), 0) /
            weekSessions.length
        )
      : null;

  const weekDepthAverage =
    weekSessions.length > 0
      ? Math.round(
          weekSessions.reduce((sum, s) => sum + (s.depthPercent ?? 0), 0) /
            weekSessions.length
        )
      : null;

  const last7 = sessions.slice(0, 7).reverse();
  const dayStrip = buildDayStrip(sessions, 5);
  const chart7 = buildDailyChart(sessions, 7, "overall");
  const chart7Depth = buildDailyChart(sessions, 7, "depth");
  const chart30 = buildDailyChart(sessions, 30, "overall");
  const pulseHistory = buildPulseHistory(sessions, 14);
  const streakAtRisk = isStreakAtRisk(streak, dayStrip);

  const conditionReport: ConditionReport = buildConditionReport(
    sessions.map((s) => ({
      plannedMinutes: s.plannedMinutes,
      overallPercent: s.overallPercent,
      depthPercent: s.depthPercent,
      relaxationLevel: s.relaxationLevel,
      stressReduction: s.stressReduction,
      baselineBpm: s.baselineBpm,
      afterBpm: s.afterBpm,
      baselineSkipped: s.baselineSkipped,
      afterSkipped: s.afterSkipped,
      completedAt: s.completedAt,
    }))
  );

  return {
    streak,
    streakAtRisk,
    todayOverall,
    recentOverall,
    weekAverage,
    weekDepthAverage,
    totalSessions: sessions.length,
    dayStrip,
    chart7,
    chart7Depth,
    chart30,
    pulseHistory,
    conditionReport,
    last7: last7.map((s) => ({
      id: s.id,
      overallPercent: s.overallPercent ?? 0,
      completedAt: s.completedAt!.toISOString(),
      depthPercent: s.depthPercent ?? 0,
    })),
  };
}

export async function getHistoryData(userId: string) {
  const sessions = await prisma.meditationSession.findMany({
    where: { userId, completedAt: { not: null } },
    orderBy: { completedAt: "desc" },
    take: 30,
  });

  return {
    sessions,
    chart7: buildDailyChart(sessions, 7, "overall"),
    chart7Depth: buildDailyChart(sessions, 7, "depth"),
    chart30: buildDailyChart(sessions, 30, "overall"),
    pulseHistory: buildPulseHistory(sessions, 14),
    dayStrip: buildDayStrip(sessions, 5),
  };
}
