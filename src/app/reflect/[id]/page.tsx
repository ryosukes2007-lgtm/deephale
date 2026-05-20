"use client";

import { DepthRing } from "@/components/DepthRing";
import { DepthTapPicker } from "@/components/DepthTapPicker";
import { LevelPicker } from "@/components/LevelPicker";
import { computeOverallPercentWithPulse } from "@/lib/scoring";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const RELAX_LABELS = ["まだ", "少し", "普通", "良い", "とても良い"];
const STRESS_LABELS = ["変わらず", "少し", "まあまあ", "かなり", "かなり楽"];

type SessionPulse = {
  baselineBpm: number | null;
  baselineSkipped: boolean;
  afterBpm: number | null;
  afterSkipped: boolean;
};

export default function ReflectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [depth, setDepth] = useState(50);
  const [relaxation, setRelaxation] = useState(3);
  const [stress, setStress] = useState(3);
  const [saving, setSaving] = useState(false);
  const [pulse, setPulse] = useState<SessionPulse | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/sessions/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.session) {
          setPulse({
            baselineBpm: d.session.baselineBpm,
            baselineSkipped: d.session.baselineSkipped,
            afterBpm: d.session.afterBpm,
            afterSkipped: d.session.afterSkipped,
          });
        }
      })
      .catch(() => null);
  }, [id]);

  const score = useMemo(() => {
    const before =
      pulse && !pulse.baselineSkipped ? pulse.baselineBpm : null;
    const after = pulse && !pulse.afterSkipped ? pulse.afterBpm : null;
    return computeOverallPercentWithPulse(
      depth,
      relaxation,
      stress,
      before,
      after
    );
  }, [depth, relaxation, stress, pulse]);

  const pulseSummary = useMemo(() => {
    if (!pulse) return null;
    if (pulse.baselineSkipped && pulse.afterSkipped) {
      return "測定をスキップしました";
    }
    const before = pulse.baselineSkipped ? null : pulse.baselineBpm;
    const after = pulse.afterSkipped ? null : pulse.afterBpm;
    if (before !== null && after !== null) {
      const delta = after - before;
      const sign = delta > 0 ? "+" : "";
      return `${before} → ${after} bpm（差 ${sign}${delta}）`;
    }
    if (before !== null) return `瞑想前 ${before} bpm（瞑想後はスキップ）`;
    if (after !== null) return `瞑想後 ${after} bpm（瞑想前はスキップ）`;
    return null;
  }, [pulse]);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        complete: true,
        depthPercent: depth,
        relaxationLevel: relaxation,
        stressReduction: stress,
      }),
    });
    if (res.ok) router.push("/");
    else setSaving(false);
  }

  return (
    <section className="flex flex-col gap-8 px-5 pt-8 pb-6">
      <header className="text-center">
        <h1 className="text-xl font-light text-cyan">振り返り</h1>
        <p className="mt-1 text-sm text-cyan/50">今日の質を記録</p>
      </header>

      {pulseSummary && (
        <div className="rounded-2xl border border-cyan/20 bg-navy-light/40 px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-cyan/50">
            指の測定（推定）
          </p>
          <p className="mt-2 font-mono text-lg text-cyan tabular-nums">{pulseSummary}</p>
          {score.usesPulse && score.pulseScore !== null && (
            <p className="mt-2 text-sm text-coral/80">
              前後の変化スコア {score.pulseScore}% → 総合の 20% に反映
            </p>
          )}
          <p className="mt-2 text-[11px] leading-snug text-cyan/40">
            カメラによる推定値です。体調の判断には使わず、あなた自身の推移の参考にしてください。
          </p>
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        <DepthRing percent={depth} size={130} label="深さ" animate />
        <div className="w-full max-w-sm">
          <p className="mb-2 text-center text-xs text-cyan/50">タップで選ぶ</p>
          <DepthTapPicker value={depth} onChange={setDepth} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm text-cyan/70">リラックス（5段階）</h2>
        <LevelPicker
          value={relaxation}
          onChange={setRelaxation}
          labels={RELAX_LABELS}
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm text-cyan/70">ストレス軽減</h2>
        <LevelPicker value={stress} onChange={setStress} labels={STRESS_LABELS} />
      </div>

      <div className="rounded-2xl border border-coral/30 bg-coral/10 px-4 py-5 text-center">
        <p className="text-sm text-coral/80">総合の質</p>
        <p className="mt-1 text-4xl font-light text-coral tabular-nums">
          {score.overall}%
        </p>
        {score.usesPulse && (
          <p className="mt-2 text-xs text-coral/60">
            深さ35% · リラックス25% · ストレス20% · 指測定20%
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={save}
        className="rounded-2xl bg-cyan py-4 text-lg font-medium text-navy disabled:opacity-50"
      >
        {saving ? "保存中…" : "記録する"}
      </button>
    </section>
  );
}
