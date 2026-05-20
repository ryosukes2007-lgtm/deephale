# Deephale デプロイ手順（Vercel + Neon PostgreSQL）

本番 URL（https）でスマホ・カメラ測定が使えるようにする手順です。

## 1. Neon で PostgreSQL を作る（無料）

1. [https://neon.tech](https://neon.tech) でアカウント作成
2. **New Project** → リージョンは Vercel に近い場所（例: AWS Tokyo）
3. ダッシュボードで接続文字列をコピー:
   - **Pooled connection** → `DATABASE_URL` 用
   - **Direct connection** → `DIRECT_URL` 用

例:

```env
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
```

## 2. ローカルで DB を確認（任意）

`.env` に上記を設定して:

```bash
cd deephale
npm install
npx prisma db push
npm run dev
```

## 3. GitHub に push

```bash
cd deephale
git init
git add .
git commit -m "Prepare Deephale for Vercel deploy"
```

GitHub で新リポジトリ `deephale` を作成し:

```bash
git remote add origin https://github.com/YOUR_USER/deephale.git
git branch -M main
git push -u origin main
```

## 4. Vercel にデプロイ

1. [https://vercel.com](https://vercel.com) にログイン
2. **Add New → Project** → GitHub の `deephale` を Import
3. **Environment Variables** に追加:

| Name | Value |
|------|--------|
| `DATABASE_URL` | Neon の Pooled URL |
| `DIRECT_URL` | Neon の Direct URL |

4. **Deploy** をクリック

初回ビルドで `vercel-build` が走り、`prisma db push` でテーブルが作成されます。

## 5. 動作確認

- デプロイ完了後の URL（例: `https://deephale-xxx.vercel.app`）をスマホで開く
- ホーム → タイマー → 瞑想 → 振り返り
- カメラ測定は **https** なのでスマホでも許可しやすい

## CLI でデプロイする場合

```bash
npm i -g vercel
cd deephale
vercel login
vercel link
vercel env add DATABASE_URL
vercel env add DIRECT_URL
vercel --prod
```

## トラブルシュート

| 症状 | 対処 |
|------|------|
| Build で Prisma エラー | `DATABASE_URL` / `DIRECT_URL` が Vercel に設定されているか確認 |
| 500 on API | Neon の DB が起動しているか、URL の `sslmode=require` |
| カメラが動かない | https の URL で開いているか、Safari/Chrome か |

## ローカル開発メモ

- 本番と同じ Neon の **branch** を dev 用に分けると安全
- 旧 SQLite の `prisma/dev.db` は本番では使いません
