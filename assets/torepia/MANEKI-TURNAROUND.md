# 招き猫 — ターンアラウンドシート（参考画像タイプ）

## 欲しい画像（参考と同じ構成）

| 上段 | マットな **立体**（粘土・ソフビ風）— 正面 / 横 / 後ろ |
| 下段 | **フラット**（太い白フチのシルエット）— 同じ3角度 |
| 背景 | 薄紫 + **グリッド**（設計図っぽい） |

DOLY_DOG 型にするなら：中央に平面IP・左右に立体も可（後回し可）。

## 招き猫の決め

- 右手（画面左）を上げて **招き**
- 左手に **小判（コイン）** → Torepia の「取引」と相性◎
- 首輪 **赤** + 鈴（金）
- 体色：クリーム白（陶器／ソフビ）

## いまのファイル

- `maneki-turnaround-sheet.svg` — レイアウト + ラフ（SVG）
- `turnaround-preview.html` — プレビュー

上段の「立体」は **仮**（SVGグラデ）。本物は下記で差し替え。

## 本物の立体 row の作り方

### A. Spline（ブラウザ・おすすめ）

1. 座り招き猫をシンプル形状で建模
2. マット白マテリアル、ソフトライト
3. 正面・横・後ろを書き出し PNG
4. Figma 等でグリッド背景に貼る

### B. Blender

1. シンプルモデル（ subdivision 少なめ）
2. マテリアル：Principled BSDF、Roughness 0.85、白
3. 3方向レンダー 1024×1024 透明 or 白背景
4. シートに合成

### C. AI 画像（ラフ→整える）

プロンプト例：

```
Character turnaround sheet, cute maneki-neko lucky cat, matte vinyl toy style,
front view side view back view, cream white body red collar gold coin,
raised paw, soft studio lighting, on light purple grid blueprint background,
professional IP design document, no text watermark
```

→ 出た画像を Photopea 等で3コマに切るか、3回生成。

## アイコンへの落とし方（後）

1. 下段 **正面 flat** をベースに簡略化
2. 1024 角丸スクエア
3. 48px で目・招き手が残るか確認

## 出力

```bash
cd assets/torepia && node export.mjs
```

（`export.mjs` に sheet 追加済みなら `node export.mjs` で PNG）
