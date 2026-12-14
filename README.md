# TrainLCD フィードバックフォーム

TrainLCD への意見や不具合報告を受け付ける独立した Web フォームです。回答者は本文を入力し、送信前に内容を確認します。FAQ と障害情報は別タブで開きます。

## ローカルで起動する

Node.js 22.12 以降と npm を使います。

```bash
npm ci
npx wrangler d1 migrations apply DB --local
npm run dev
```

Wrangler が表示した localhost の URL を開きます。ローカルの回答は `.wrangler/state/` に保存されます。次のコマンドで構文、異常系、デプロイ用のバンドルを確認できます。

```bash
npm run lint
npm test
npm run build
```

## 回答を確認する

運営担当者は Wrangler で次のクエリを実行します。日時は UTC です。本番の回答を確認するときは、対象の D1 にアクセスできるアカウントでログインし、`--local` を `--remote` に変更してください。回答を公開する HTTP エンドポイントは設けていません。

```bash
npx wrangler d1 execute DB --local --command 'SELECT received_at, id, description FROM feedback ORDER BY received_at DESC LIMIT 50'
```

## Cloudflare に設定する

1. 担当者が `npx wrangler login` で対象アカウントにログインします。
2. `npx wrangler d1 create trainlcd-questionnaire` でデータベースを作成します。
3. `wrangler.jsonc` の開発用 `database_id` を作成した ID に置き換えます。バインディング名は `DB` です。レート制限の `namespace_id` には、同じアカウント内の別用途と重複しない数値を設定してください。
4. `npx wrangler d1 migrations apply DB --remote` でテーブルを作成します。
5. `npx wrangler deploy` で Worker と静的ファイルを公開します。

API トークンを使う場合は実行環境のシークレットに保存してください。ブラウザに渡す認証情報はありません。回答の閲覧権限は担当者に限定してください。

## 受付と運用

本文の前後の空白を取り除き、1文字から受け付けます。Web では上限を4,000 UTF-16コード単位、リクエストを32 KiBに設定しています。同一オリジンからの JSON を受け付け、接続元ごとに1分あたり10回を目安に制限します。回線を共有する利用者は同じ制限を受けることがあります。接続元 IP は回答テーブルに保存しません。同じ送信 ID と本文で再試行しても回答は1件です。

アプリの通常報告も本文1欄で、手動添付欄はありません。アプリでは自動取得した画像がある場合にアップロードし、セッション認証付きで `/postFeedback` に送信します。Functions ではキューを経由して AI 分類、GitHub 起票、Discord 通知を行います。Web では画面を取得せず、アプリの診断情報やクラッシュレポートも収集しません。担当者は D1 で回答を確認します。外部サービスへの転送は行いません。

参照元は [MobileApp のフォーム](https://github.com/TrainLCD/MobileApp/blob/7d515eef51f59be0f6bb41a6e44b6b3fd5a2012d/src/components/NewReportModal.tsx)、[送信処理](https://github.com/TrainLCD/MobileApp/blob/7d515eef51f59be0f6bb41a6e44b6b3fd5a2012d/src/hooks/useFeedback.ts)、[Functions の受付後の運用](https://github.com/TrainLCD/functions/blob/732afaeca324e60cf6d2b388fe39bfd3654115f8/README.md)です。ヘッダーのロゴは [TrainLCD 公式 FAQ](https://trainlcd.app/faq/) と共通です。
