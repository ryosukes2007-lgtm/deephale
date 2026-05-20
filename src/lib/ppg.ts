/** カメラPPG用: 時刻(秒)と赤チャンネル平均などの明るさ指標 */

export type PpgSample = { t: number; v: number };

export type PpgFailureReason =
  | "too_short"
  | "finger_not_detected"
  | "signal_too_weak"
  | "peaks_insufficient"
  | "rhythm_irregular"
  | "bpm_out_of_range";

export type PpgAnalysis =
  | { ok: true; bpm: number }
  | { ok: false; reason: PpgFailureReason; message: string; tips: string[] };

const FAILURE_COPY: Record<
  PpgFailureReason,
  { message: string; tips: string[] }
> = {
  too_short: {
    message: "測定時間が足りませんでした。",
    tips: [
      "設定で測定秒数を長くしてみてください",
      "指を離さず、最後までそのまま当ててください",
    ],
  },
  finger_not_detected: {
    message: "指がカメラに当たっていないようです。",
    tips: [
      "背面カメラのレンズを指先で軽く覆ってください",
      "画面が赤っぽく見えるまで押し当てる",
      "指の爪ではなく、指腹を当てる",
    ],
  },
  signal_too_weak: {
    message: "波形が弱く、心拍を読み取れませんでした。",
    tips: [
      "少し暗い場所で試す（直射日光は避ける）",
      "指を強く押しすぎず、密着させる",
      "フラッシュが使える機種では点灯を待つ",
    ],
  },
  peaks_insufficient: {
    message: "心拍のリズムがはっきりしませんでした。",
    tips: [
      "測定中は指も体も動かさない",
      "呼吸は自然なまま、力を抜く",
      "もう一度、同じ指の当て方で測る",
    ],
  },
  rhythm_irregular: {
    message: "リズムが不安定で、数値にできませんでした。",
    tips: [
      "指をレンズから少し離しすぎない",
      "冷えていると波形が乱れやすいです",
      "設定の測定秒数を30秒に延ばす",
    ],
  },
  bpm_out_of_range: {
    message: "推定値が通常の範囲外でした。",
    tips: [
      "指の当て方を変えてやり直す",
      "別の指で試す",
      "うまくいかない場合はスキップして瞑想だけ記録",
    ],
  },
};

function smoothValues(values: number[], halfWindow: number): number[] {
  const n = values.length;
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    let c = 0;
    for (
      let j = Math.max(0, i - halfWindow);
      j <= Math.min(n - 1, i + halfWindow);
      j++
    ) {
      s += values[j];
      c++;
    }
    out[i] = s / c;
  }
  return out;
}

function fail(reason: PpgFailureReason): PpgAnalysis {
  const copy = FAILURE_COPY[reason];
  return { ok: false, reason, message: copy.message, tips: copy.tips };
}

/** 時系列から bpm を推定。失敗時は理由と対処ヒント付き */
export function analyzePpgSeries(samples: PpgSample[]): PpgAnalysis {
  if (samples.length < 40) return fail("too_short");

  const values = samples.map((s) => s.v);
  const smoothed = smoothValues(values, 2);
  const mean = smoothed.reduce((a, b) => a + b, 0) / smoothed.length;
  const variance =
    smoothed.reduce((a, b) => a + (b - mean) ** 2, 0) / smoothed.length;
  const std = Math.sqrt(variance) || 0.001;

  if (mean <= 8) return fail("finger_not_detected");
  if (std / mean < 0.015) return fail("signal_too_weak");

  const threshold = mean + Math.max(0.06 * mean, 0.18 * std);
  const peakIndices: number[] = [];
  const minDt = 0.32;

  for (let i = 3; i < smoothed.length - 3; i++) {
    const v = smoothed[i];
    if (v < threshold) continue;
    if (v <= smoothed[i - 1] || v <= smoothed[i + 1]) continue;
    if (v <= smoothed[i - 2] || v <= smoothed[i + 2]) continue;
    const t = samples[i].t;
    if (peakIndices.length > 0) {
      const lastT = samples[peakIndices[peakIndices.length - 1]].t;
      if (t - lastT < minDt) continue;
    }
    peakIndices.push(i);
  }

  if (peakIndices.length < 3) return fail("peaks_insufficient");

  const dts: number[] = [];
  for (let k = 1; k < peakIndices.length; k++) {
    dts.push(samples[peakIndices[k]].t - samples[peakIndices[k - 1]].t);
  }
  dts.sort((a, b) => a - b);
  const median = dts[Math.floor(dts.length / 2)];
  if (median < 0.38 || median > 1.85) return fail("rhythm_irregular");

  const bpm = Math.round(60 / median);
  if (bpm < 42 || bpm > 195) return fail("bpm_out_of_range");

  return { ok: true, bpm };
}

export function estimateBpmFromSeries(samples: PpgSample[]): number | null {
  const result = analyzePpgSeries(samples);
  return result.ok ? result.bpm : null;
}

/** 動画フレームの中心矩形から R 平均（0–255） */
export function sampleRedMeanFromVideo(
  video: HTMLVideoElement,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): number | null {
  if (video.readyState < 2 || video.videoWidth < 16) return null;
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cw = Math.floor(vw * 0.35);
  const ch = Math.floor(vh * 0.35);
  const sx = Math.floor((vw - cw) / 2);
  const sy = Math.floor((vh - ch) / 2);
  ctx.drawImage(video, sx, sy, cw, ch, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  let sum = 0;
  const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    sum += d[i];
  }
  return sum / n;
}

export function cameraErrorMessage(err: unknown): {
  message: string;
  tips: string[];
} {
  const name = err instanceof DOMException ? err.name : "";
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return {
        message: "カメラの使用が許可されていません。",
        tips: [
          "ブラウザのアドレスバー横のカメラアイコンから「許可」",
          "iPhone の場合は Safari の設定 → カメラを確認",
          "許可できない場合は「スキップ」で瞑想だけ続行できます",
        ],
      };
    case "NotFoundError":
    case "DevicesNotFoundError":
      return {
        message: "カメラが見つかりませんでした。",
        tips: [
          "スマホの背面カメラがある端末でお試しください",
          "PC の場合は内蔵カメラを指で覆う形でも可",
        ],
      };
    case "NotReadableError":
    case "TrackStartError":
      return {
        message: "カメラが他のアプリで使われている可能性があります。",
        tips: [
          "カメラアプリなどを閉じてから再試行",
          "ブラウザのタブを一度閉じて開き直す",
        ],
      };
    case "SecurityError":
      return {
        message: "安全な接続（HTTPS）が必要です。",
        tips: [
          "本番 URL は https:// で開いてください",
          "開発中は localhost なら利用できます",
        ],
      };
    default:
      return {
        message: "カメラを起動できませんでした。",
        tips: [
          "Safari または Chrome でお試しください",
          "ページを再読み込みしてからもう一度",
          "測定はスキップして瞑想だけ記録できます",
        ],
      };
  }
}
