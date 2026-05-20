"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AiAdviceCard } from "@/components/AiAdviceCard";
import { ConditionCard } from "@/components/ConditionCard";
import { FlowerIcon } from "@/components/FlowerIcon";
import { generateAiAdvice } from "@/lib/ai-advice";
import type { ConditionReport } from "@/lib/insights";

export default function MeditatePage() {
  const [advice, setAdvice] = useState<string | null>(null);
  const [condition, setCondition] = useState<ConditionReport | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((stats) => {
        if (stats) {
          setAdvice(generateAiAdvice(stats));
          if (stats.conditionReport) setCondition(stats.conditionReport);
        }
      })
      .catch(() =>
        setAdvice(
          "タイマーで時間を決めて、終わったら指の測定と振り返りを。"
        )
      );
  }, []);

  return (
    <section className="flex flex-col gap-6 px-5 pt-10 pb-6">
      <header className="text-center">
        <FlowerIcon size={56} className="mx-auto text-cyan" />
        <h1 className="mt-4 text-xl font-light text-cyan">瞑想</h1>
        <p className="mt-1 text-sm text-cyan/50">静けさの時間へ</p>
      </header>

      {condition && <ConditionCard report={condition} />}

      {advice && <AiAdviceCard message={advice} />}

      <div className="rounded-2xl border border-cyan/15 bg-navy-light/25 px-4 py-5 text-center">
        <p className="text-sm text-cyan/70">準備ができたら</p>
        <p className="mt-1 text-xs text-cyan/45">
          タイマーで時間を決めてから、指の測定 → 瞑想 → 振り返り
        </p>
        <Link
          href="/timer"
          className="mt-4 block rounded-2xl bg-cyan py-4 text-lg font-medium text-navy transition hover:bg-cyan/90"
        >
          タイマーを設定して始める
        </Link>
      </div>

      <p className="text-center text-xs leading-relaxed text-cyan/35">
        安らぎ · 集中 · 内側のエネルギー
      </p>
    </section>
  );
}
