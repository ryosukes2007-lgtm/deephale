"use client";

import {
  analyzePpgSeries,
  cameraErrorMessage,
  sampleRedMeanFromVideo,
  type PpgSample,
} from "@/lib/ppg";
import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "intro" | "running" | "done" | "error";

type FingerPulseMeasureProps = {
  title: string;
  description: string;
  /** 測定ウィンドウ（秒） */
  durationSec?: number;
  onComplete: (bpm: number) => void;
  onSkip: () => void;
};

export function FingerPulseMeasure({
  title,
  description,
  durationSec = 22,
  onComplete,
  onSkip,
}: FingerPulseMeasureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const samplesRef = useRef<PpgSample[]>([]);
  const lastSampleAtRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("intro");
  const [progress, setProgress] = useState(0);
  const [previewBpm, setPreviewBpm] = useState<number | null>(null);
  const [finalBpm, setFinalBpm] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorTips, setErrorTips] = useState<string[]>([]);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const cancelRaf = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      cancelRaf();
      stopStream();
    };
  }, [cancelRaf, stopStream]);

  const startMeasurement = async () => {
    setErrorMessage(null);
    setErrorTips([]);
    setPreviewBpm(null);
    setFinalBpm(null);
    samplesRef.current = [];
    lastSampleAtRef.current = 0;

    if (!navigator.mediaDevices?.getUserMedia) {
      const copy = cameraErrorMessage(new DOMException("", "NotFoundError"));
      setErrorMessage(copy.message);
      setErrorTips(copy.tips);
      setPhase("error");
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.location.protocol !== "https:" &&
      !window.location.hostname.includes("localhost") &&
      window.location.hostname !== "127.0.0.1"
    ) {
      setErrorMessage("カメラ測定には HTTPS または localhost が必要です。");
      setErrorTips([
        "開発中は http://localhost:3000 で開いてください",
        "本番では https:// の URL を使ってください",
      ]);
      setPhase("error");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;

      const track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities?.() as { torch?: boolean } | undefined;
      if (caps?.torch) {
        try {
          await track.applyConstraints({
            advanced: [{ torch: true }],
          } as unknown as MediaTrackConstraints);
        } catch {
          /* フラッシュ非対応は無視 */
        }
      }

      const video = videoRef.current;
      if (!video) {
        stopStream();
        return;
      }
      video.srcObject = stream;
      if (video.readyState >= 2) {
        await video.play();
      } else {
        await new Promise<void>((resolve, reject) => {
          const onMeta = () => {
            video.removeEventListener("loadedmetadata", onMeta);
            void video.play().then(() => resolve()).catch(reject);
          };
          video.addEventListener("loadedmetadata", onMeta);
          video.addEventListener("error", () => reject(new Error("video")));
        });
      }

      setPhase("running");
      const t0 = performance.now() / 1000;

      const tick = () => {
        const now = performance.now() / 1000;
        const elapsed = now - t0;
        setProgress(Math.min(1, elapsed / durationSec));

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d", { willReadFrequently: true });
        if (video && ctx && canvas) {
          const w = 64;
          const h = 64;
          if (canvas.width !== w) {
            canvas.width = w;
            canvas.height = h;
          }
          const v = sampleRedMeanFromVideo(video, ctx, w, h);
          if (v !== null && now - lastSampleAtRef.current >= 1 / 26) {
            lastSampleAtRef.current = now;
            samplesRef.current.push({ t: elapsed, v });
            const tail = samplesRef.current.filter((s) => s.t >= elapsed - 9);
            const est = analyzePpgSeries(tail);
            if (est.ok) setPreviewBpm(est.bpm);
          }
        }

        if (elapsed < durationSec) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          cancelRaf();
          stopStream();
          const result = analyzePpgSeries(samplesRef.current);
          if (result.ok) {
            setFinalBpm(result.bpm);
            setPhase("done");
          } else {
            setErrorMessage(result.message);
            setErrorTips(result.tips);
            setPhase("error");
          }
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopStream();
      const copy = cameraErrorMessage(err);
      setErrorMessage(copy.message);
      setErrorTips(copy.tips);
      setPhase("error");
    }
  };

  const retry = () => {
    cancelRaf();
    stopStream();
    setPhase("intro");
    setProgress(0);
    setPreviewBpm(null);
    setErrorMessage(null);
    setErrorTips([]);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-cyan/20 bg-navy-light/50 p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-medium text-cyan">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-cyan/65">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            cancelRaf();
            stopStream();
            onSkip();
          }}
          className="shrink-0 text-xs text-cyan/45 underline decoration-cyan/30 hover:text-cyan"
        >
          スキップ
        </button>
      </div>

      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
        autoPlay
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden />

      {phase === "intro" && (
        <div className="flex flex-col gap-4">
          <ul className="list-inside list-disc space-y-1 text-sm text-cyan/70">
            <li>背面カメラを指で軽く覆う（画面が真っ赤に近づく）</li>
            <li>フラッシュが付く機種では点灯します</li>
            <li>約 {durationSec} 秒、そのまま動かさない</li>
          </ul>
          <button
            type="button"
            onClick={startMeasurement}
            className="rounded-xl bg-cyan py-3.5 text-base font-medium text-navy"
          >
            カメラを許可して測定
          </button>
          <p className="text-center text-[11px] leading-snug text-cyan/40">
            推定の心拍です。医療機器ではありません。体調に不安がある場合は測定をスキップしてください。
          </p>
        </div>
      )}

      {phase === "running" && (
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="rgba(110,184,196,0.2)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#6eb8c4"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 44}
                strokeDashoffset={2 * Math.PI * 44 * (1 - progress)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {previewBpm ? (
                <span className="text-2xl font-light tabular-nums text-cyan">
                  ~{previewBpm}
                </span>
              ) : (
                <span className="text-sm text-cyan/50">検出中…</span>
              )}
              <span className="text-[10px] text-cyan/45">bpm</span>
            </div>
          </div>
          <p className="text-center text-sm text-cyan/60">指を離さないでください</p>
        </div>
      )}

      {phase === "done" && finalBpm !== null && (
        <div className="flex flex-col items-center gap-4 py-2">
          <p className="text-sm text-cyan/70">この測定結果</p>
          <p className="text-5xl font-extralight tabular-nums text-coral">{finalBpm}</p>
          <p className="text-sm text-cyan/50">bpm（推定）</p>
          <div className="flex w-full flex-col gap-2">
            <button
              type="button"
              onClick={() => onComplete(finalBpm)}
              className="rounded-xl bg-cyan py-3 font-medium text-navy"
            >
              この結果で続ける
            </button>
            <button
              type="button"
              onClick={retry}
              className="rounded-xl border border-cyan/30 py-3 text-cyan"
            >
              やり直す
            </button>
          </div>
        </div>
      )}

      {phase === "error" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-coral/90">{errorMessage}</p>
          {errorTips.length > 0 && (
            <ul className="list-inside list-disc space-y-1 text-sm text-cyan/65">
              {errorTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={retry}
            className="rounded-xl border border-cyan/30 py-3 text-cyan"
          >
            もう一度
          </button>
        </div>
      )}
    </div>
  );
}
