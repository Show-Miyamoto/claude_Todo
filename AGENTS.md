<!--injected-by-void-v1.12.2-->
## Void

- This project uses [Void](https://void.cloud), a full-stack Vite framework for Cloudflare Workers with file-based API routing, server-rendered pages, and typed backend services.
- Use Void's CLI and typed APIs. Before working with Void, read the relevant Markdown docs in `node_modules/void/docs/`; start with `guide/quickstart.md` for setup and `reference/cli.md` for commands.

Todoアプリ（Void + React）

@AGENTS.md

目的

ハーネスエンジニアリング学習用の小さなTodoアプリ。小さく保つことが最優先。

スコープ（これだけ作る）
Todoの追加 / 完了切り替え / 削除 / 一覧表示
認証（メール + パスワードのみ。void/auth）と、ユーザーごとのTodo
永続化は todos テーブル + Void が自動で作る認証テーブル（user / session / account / verification）のみ
テスト数本とlintが通る状態
作らないもの（頼まれていなければ追加しない）
SNSログイン、パスワードリセット、メール確認、プロフィール編集、タグ、期限、通知、検索
状態管理ライブラリ、UIコンポーネントライブラリの追加
本番デプロイ（最後に私が明示的に依頼したときのみ）
開発ルール
Voidの機能を使う前に、node_modules/void/docs/ の該当ドキュメントを読む。記憶で書かない。
1機能ずつ進める。Planを提示 → 承認後に実装 → テスト → lint の順。
「完了」と報告する前に、下記のテストとlintを必ず実行して通す。
依存パッケージの追加は、理由を示して事前に確認する。
変更は最小限にし、依頼範囲外のリファクタリングはしない。
コマンド
<!-- `npx void init` 後に package.json の scripts を確認し、実際のコマンドを記入する -->
dev: npm run dev
test: npm test
lint: npm run lint
つまずきメモ（エージェントが間違えたら、ここかルールに追記する）
- WSLで `vp lint` が `panicked at crates/oxc_allocator/src/pool/fixed_size.rs` で落ちる: lint設定のJSプラグインが大きな仮想メモリを確保し、`vm.overcommit_memory=0` だと拒否される。PowerShellで `wsl -u root sysctl -w vm.overcommit_memory=1` を実行する（WSL再起動で戻るので毎回必要）。
- `tests/` を作ったのに lint が `no-unsafe-call`（`error` 型）で落ちる: `tsconfig.json` の `include` に入っていないディレクトリは、型を使う lint で型が解決されない。新しいディレクトリを足したら `include` にも足す。
<!--/injected-by-void-->
