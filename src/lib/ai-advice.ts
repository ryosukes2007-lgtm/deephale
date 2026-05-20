import type { TimerZone } from "./timer-zones";
import { getZoneMeta } from "./timer-zones";

export type AdviceStats = {
  streak: number;
  streakAtRisk: boolean;
  todayOverall: number | null;
  weekAverage: number | null;
  recentOverall: number | null;
  totalSessions: number;
};

export function generateAiAdvice(stats: AdviceStats): string {
  if (stats.totalSessions === 0) {
    return "はじめての瞑想へ。タイマーで時間を決めて、終わったら質を記録しましょう。";
  }
  if (stats.streakAtRisk) {
    return "今日はまだ記録がありません。10分だけでも、ストリークを保てます。";
  }
  if (stats.todayOverall != null && stats.todayOverall >= 80) {
    return "今日は深く入れています。この調子で、同じ時間帯を続けてみましょう。";
  }
  if (stats.todayOverall != null && stats.todayOverall < 50) {
    return "今日は少し浅めでした。明日は5分長く、同じ場所で試してみましょう。";
  }
  if (stats.weekAverage != null && stats.recentOverall != null) {
    if (stats.recentOverall > stats.weekAverage + 5) {
      return "ここ数日、質が上がっています。今のペースを大切に。";
    }
    if (stats.recentOverall < stats.weekAverage - 5) {
      return "最近は少し浅めです。短い時間から、呼吸を整えるだけでもOKです。";
    }
  }
  if (stats.streak >= 3) {
    return `${stats.streak}日連続です。短い瞑想でも、続けることがいちばんの力になります。`;
  }
  return "タイマーで時間を決めて、終わったら指の測定と振り返りを。記録が「深さ」を見えるようにします。";
}

export function getZoneAdvice(
  zone: TimerZone,
  stats?: AdviceStats | null
): string {
  const base = getZoneMeta(zone).baseAdvice;

  if (!stats) return base;

  if (zone === "short") {
    if (stats.streakAtRisk) {
      return `${base} 今日は短期から始めて、ストリークをつなぎましょう。`;
    }
    if (stats.totalSessions < 5) {
      return `${base} 最初のうちは5分前後が続けやすいです。`;
    }
  }

  if (zone === "medium") {
    if (stats.weekAverage != null && stats.weekAverage >= 70) {
      return `${base} 最近の記録が良好。中期で質をキープしやすいタイミングです。`;
    }
    if (stats.todayOverall != null && stats.todayOverall < 50) {
      return `${base} 今日は浅めなら、無理に伸ばさず中期の定番から。`;
    }
  }

  if (zone === "long") {
    if (stats.totalSessions < 10) {
      return `${base} まずは短期・中期に慣れてから長期へ。`;
    }
    if (stats.recentOverall != null && stats.recentOverall >= 75) {
      return `${base} 調子が良い日は、長期で深さを伸ばせます。`;
    }
  }

  return base;
}
