import { classifyMinutes } from "./timer-zones";

export type InsightTone = "neutral" | "watch" | "positive";

export type ConditionInsight = {
  id: string;
  tone: InsightTone;
  title: string;
  body: string;
};

export type ConditionReport = {
  summary: string;
  insights: ConditionInsight[];
  hasEnoughData: boolean;
};

export type SessionForInsight = {
  plannedMinutes: number | null;
  overallPercent: number | null;
  depthPercent: number | null;
  relaxationLevel: number | null;
  stressReduction: number | null;
  baselineBpm: number | null;
  afterBpm: number | null;
  baselineSkipped: boolean;
  afterSkipped: boolean;
  completedAt: Date | null;
};

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function zoneOf(plannedMinutes: number | null): "short" | "medium" | "long" | "unknown" {
  if (plannedMinutes == null || plannedMinutes <= 0) return "unknown";
  return classifyMinutes(plannedMinutes);
}

export function buildConditionReport(
  sessions: SessionForInsight[]
): ConditionReport {
  const completed = sessions.filter(
    (s) => s.completedAt && s.overallPercent != null
  );

  if (completed.length === 0) {
    return {
      summary: "記録が増えると、ここに傾向が表示されます",
      insights: [
        {
          id: "empty",
          tone: "neutral",
          title: "はじめの一歩",
          body: "1回終えて振り返ると、短期・中期・長期の使い方や体の反応が見えてきます。",
        },
      ],
      hasEnoughData: false,
    };
  }

  const insights: ConditionInsight[] = [];
  const recent = completed.slice(0, 7);
  const prev = completed.slice(7, 14);

  const recentOverall = avg(
    recent.map((s) => s.overallPercent!).filter((v) => v != null)
  );
  const prevOverall = avg(
    prev.map((s) => s.overallPercent!).filter((v) => v != null)
  );

  const recentDepth = avg(
    recent.map((s) => s.depthPercent ?? 0)
  );
  const prevDepth = avg(
    prev.map((s) => s.depthPercent ?? 0)
  );

  // 短期偏重
  const withPlan = recent.filter((s) => s.plannedMinutes != null && s.plannedMinutes > 0);
  const shortCount = withPlan.filter(
    (s) => zoneOf(s.plannedMinutes) === "short"
  ).length;
  if (withPlan.length >= 2 && shortCount / withPlan.length >= 0.6) {
    insights.push({
      id: "short-heavy",
      tone: "neutral",
      title: "短期中心の使い方",
      body: "ここ最近、短い瞑想が多めです。リセットや習慣維持向き。深さを伸ばすなら中期（15分前後）を週に1〜2回混ぜるとバランスが取りやすいです。",
    });
  }

  // 質の低下
  if (
    recentOverall != null &&
    prevOverall != null &&
    prev.length >= 3 &&
    recentOverall < prevOverall - 8
  ) {
    insights.push({
      id: "quality-drop",
      tone: "watch",
      title: "質が前週より下がり気味",
      body: `直近の総合平均がおおよそ ${Math.round(prevOverall)}% → ${Math.round(recentOverall)}%。疲れやストレス期のサインかもしれません。無理に長くせず、短期5分＋指測定だけでも記録を続けましょう。`,
    });
  }

  // 質の上昇
  if (
    recentOverall != null &&
    prevOverall != null &&
    prev.length >= 3 &&
    recentOverall > prevOverall + 8
  ) {
    insights.push({
      id: "quality-up",
      tone: "positive",
      title: "質が上向き",
      body: `総合の質が前の期間より改善しています（おおよそ ${Math.round(prevOverall)}% → ${Math.round(recentOverall)}%）。同じ時間帯・同じ長さをキープすると安定しやすいです。`,
    });
  }

  // 深さ低下
  if (
    recentDepth != null &&
    prevDepth != null &&
    prev.length >= 3 &&
    recentDepth < prevDepth - 10
  ) {
    insights.push({
      id: "depth-drop",
      tone: "watch",
      title: "深さが浅めに推移",
      body: "意識の「入り方」が浅めの日が続いています。環境（明るさ・音）を揃えるか、中期タイマーで落ち着いてから始めてみてください。",
    });
  }

  // 指測定：落ち着きにくい
  const pulseSessions = recent.filter(
    (s) =>
      !s.baselineSkipped &&
      !s.afterSkipped &&
      s.baselineBpm != null &&
      s.afterBpm != null
  );
  if (pulseSessions.length >= 2) {
    const deltas = pulseSessions.map((s) => s.afterBpm! - s.baselineBpm!);
    const avgDelta = avg(deltas)!;
    if (avgDelta >= 0) {
      insights.push({
        id: "pulse-no-drop",
        tone: "watch",
        title: "瞑想後も心拍が下がりにくい傾向",
        body: "指の測定では、前後で bpm があまり下がっていない日が続いています。体が緊張したままの可能性。短い休憩や、開始前の30秒だけ呼吸を整えてから入ると変化が出やすいです。",
      });
    } else if (avgDelta <= -8) {
      insights.push({
        id: "pulse-good",
        tone: "positive",
        title: "体がよく落ち着いている",
        body: `指測定では瞑想後に bpm が平均 ${Math.round(Math.abs(avgDelta))} 前後下がる傾向です。リラックス反応が出やすい状態と考えられます。`,
      });
    }
  }

  // リラックス・ストレス評価が低め
  const lowRelax = recent.filter(
    (s) => s.relaxationLevel != null && s.relaxationLevel <= 2
  ).length;
  const lowStress = recent.filter(
    (s) => s.stressReduction != null && s.stressReduction <= 2
  ).length;
  if (recent.length >= 3 && (lowRelax >= 2 || lowStress >= 2)) {
    insights.push({
      id: "stress-high",
      tone: "watch",
      title: "ストレス・緊張が残りやすい",
      body: "振り返りでリラックスやストレス軽減の評価が低めの日が続いています。瞑想の「質」より、まず短時間で体を休めることを優先しても大丈夫です。",
    });
  }

  // 夜間集中
  const nightCount = recent.filter((s) => {
    if (!s.completedAt) return false;
    const h = s.completedAt.getHours();
    return h >= 21 || h < 5;
  }).length;
  if (recent.length >= 3 && nightCount / recent.length >= 0.6) {
    insights.push({
      id: "night-pattern",
      tone: "neutral",
      title: "夜の瞑想が多い",
      body: "記録の多くが夜間です。眠る前のリセットとして使えています。深さが浅い日が続く場合は、少し早い時間帯も試してみてください。",
    });
  }

  // 記録が少ない
  if (completed.length < 3) {
    insights.push({
      id: "few-data",
      tone: "neutral",
      title: "記録が増えると精度アップ",
      body: "あと数回記録が溜まると、短期偏重や質の推移をよりはっきり読み取れます。",
    });
  }

  const picked = insights.slice(0, 3);

  if (picked.length === 0) {
    picked.push({
      id: "stable",
      tone: "positive",
      title: "おおむね安定",
      body: "大きな偏りは見られません。今のペースで、短期・中期・長期を使い分けながら続けてみましょう。",
    });
  }

  const summary = picked[0].title;

  return {
    summary,
    insights: picked,
    hasEnoughData: completed.length >= 3,
  };
}
