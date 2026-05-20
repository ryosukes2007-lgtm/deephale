"use client";

import { AppIcon } from "@/components/AppIcon";
import {
  DEFAULT_PULSE_DURATION,
  getPulseMeasureDuration,
  PULSE_DURATION_OPTIONS,
  setPulseMeasureDuration,
  type PulseDurationSec,
} from "@/lib/pulse-settings";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [displayName, setDisplayName] = useState("");
  const [pulseSec, setPulseSec] = useState<PulseDurationSec>(DEFAULT_PULSE_DURATION);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setDisplayName(d.displayName ?? ""));
    setPulseSec(getPulseMeasureDuration());
  }, []);

  async function save() {
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName }),
    });
    setPulseMeasureDuration(pulseSec);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <section className="flex flex-col gap-8 px-5 pt-10">
      <header className="flex flex-col items-center gap-3">
        <AppIcon size={72} />
        <h1 className="text-xl font-light text-cyan">設定</h1>
      </header>

      <label className="flex flex-col gap-2 text-sm text-cyan/70">
        表示名
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="ゲスト"
          className="rounded-xl border border-cyan/25 bg-navy-light/50 px-4 py-3 text-cyan outline-none focus:border-cyan"
        />
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm text-cyan/70">指測定の長さ</legend>
        <div className="flex gap-2">
          {PULSE_DURATION_OPTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setPulseSec(sec)}
              className={`flex-1 rounded-xl border py-3 text-sm transition ${
                pulseSec === sec
                  ? "border-cyan bg-cyan/20 text-cyan"
                  : "border-cyan/25 text-cyan/50 hover:border-cyan/50"
              }`}
            >
              {sec}秒
            </button>
          ))}
        </div>
        <p className="text-xs text-cyan/45">
          短いほど早いが不安定になりやすいです。うまく測れないときは30秒を試してください。
        </p>
      </fieldset>

      <button
        type="button"
        onClick={save}
        className="rounded-xl border border-cyan/30 py-3 text-cyan"
      >
        {saved ? "保存しました" : "保存"}
      </button>

      <p className="text-center text-xs text-cyan/30">
        Deephale — deep + hale
      </p>
    </section>
  );
}
