# ブランチとプルリクエスト

- 作業ブランチは TrainLCD の他リポジトリに合わせ、用途に応じて命名する。機能追加は `feature/<topic>`、不具合修正は `fix/<topic>`、リリース準備は `release/<version>`、本番の緊急修正は `hotfix/<topic>` を使う。
- ドキュメントや保守作業には TrainLCD/Website の例に沿って `docs/<topic>`、`chore/<topic>` を使う。`<topic>` は内容を短い英語の kebab-case で表す。初回の push 前に用途と名前が合っていることを確認する。
- `main` 以外に push したら、そのブランチから `main` へのオープンな PR を確認する。既存の PR があれば継続して使い、なければ作成する。デプロイを伴う場合も同様に扱う。
- 完了報告の前に、PR の対象が `main`、変更元が push したブランチ、先頭コミットが push したコミットと一致することを確認し、報告に PR のリンクを含める。
