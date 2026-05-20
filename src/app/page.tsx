import Link from "next/link";
import { AppIcon } from "@/components/AppIcon";
import { ConditionCard } from "@/components/ConditionCard";
import { DayStripBadge } from "@/components/DayStripBadge";
import { HomeChartSection, HomeHeroRing } from "@/components/HomeInteractive";
import { getCurrentUser } from "@/lib/session";
import { getUserStats } from "@/lib/stats";

export default async function HomePage() {
  const user = await getCurrentUser();
  const stats = user ? await getUserStats(user.id) : null;

  const todayPercent = stats?.todayOverall ?? null;
  const displayPercent = todayPercent ?? stats?.recentOverall ?? null;

  return (
    <div className="flex flex-col gap-6 px-5 pt-8 pb-4">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <AppIcon size={48} />
          <div>
            <h1 className="text-xl font-light tracking-wide text-cyan">Deephale</h1>
            <p className="text-xs text-cyan/45">瞑想の質を記録</p>
          </div>
        </div>
        <Link
          href="/timer"
          className="shrink-0 rounded-xl border border-cyan/25 bg-cyan/10 px-3 py-2 text-xs font-medium text-cyan transition hover:bg-cyan/20"
        >
          タイマー
        </Link>
      </header>

      <section className="flex flex-col items-center gap-3 rounded-2xl border border-cyan/15 bg-navy-light/40 px-5 py-7">
        <p className="text-sm text-cyan/55">
          {todayPercent !== null ? "今日の深さ" : "最近の深さ"}
        </p>
        <p className="text-5xl font-extralight tabular-nums text-coral">
          {displayPercent !== null ? `${displayPercent}%` : "—"}
        </p>
        <HomeHeroRing
          displayPercent={displayPercent}
          label={displayPercent !== null ? "総合の質" : "まだ記録なし"}
        />
        {stats && stats.streak > 0 && (
          <p className="text-sm font-medium text-coral">
            🔥 {stats.streak} 日連続
          </p>
        )}
        {stats?.streakAtRisk && (
          <p className="rounded-lg bg-coral/10 px-3 py-2 text-center text-xs text-coral/90">
            今日まだ記録がありません。ストリークを保つなら瞑想しましょう
          </p>
        )}
      </section>

      {stats?.conditionReport && (
        <ConditionCard report={stats.conditionReport} />
      )}

      {stats && stats.dayStrip.length > 0 && (
        <DayStripBadge days={stats.dayStrip} title="5日バッジ" />
      )}

      {stats && <HomeChartSection chart7={stats.chart7} />}

      <section className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl border border-cyan/15 bg-navy-light/30 p-3">
          <p className="text-[10px] text-cyan/45">今週平均</p>
          <p className="mt-1 text-xl tabular-nums text-cyan">
            {stats?.weekAverage != null ? `${stats.weekAverage}%` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-cyan/15 bg-navy-light/30 p-3">
          <p className="text-[10px] text-cyan/45">ストリーク</p>
          <p className="mt-1 text-xl tabular-nums text-cyan">{stats?.streak ?? 0}</p>
        </div>
        <div className="rounded-xl border border-cyan/15 bg-navy-light/30 p-3">
          <p className="text-[10px] text-cyan/45">セッション</p>
          <p className="mt-1 text-xl tabular-nums text-cyan">
            {stats?.totalSessions ?? 0}
          </p>
        </div>
      </section>

      {stats?.weekDepthAverage != null && (
        <p className="text-center text-xs text-cyan/40">
          今週の深さ平均 {stats.weekDepthAverage}%
        </p>
      )}

      <Link
        href="/meditate"
        className="block rounded-2xl bg-cyan/15 py-4 text-center text-lg text-cyan transition hover:bg-cyan/25"
      >
        瞑想する
      </Link>
    </div>
  );
}
