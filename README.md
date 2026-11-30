# claude-todo

[Void](https://void.cloud) + React で作る、ハーネスエンジニアリング学習用の小さな Todo アプリです。小さく保つことを最優先にしています。

## 機能

- Todo の追加 / 完了切り替え / 削除 / 一覧表示

認証・複数ユーザー・タグ・期限・通知・検索などは扱いません。

## 技術スタック

- [Void](https://void.cloud)（Cloudflare Workers 向けフルスタック Vite フレームワーク）
- React
- Cloudflare D1（SQLite）+ Drizzle ORM（Void 同梱）

## セットアップ

```sh
npm install
```

## コマンド

| コマンド       | 内容                 |
| -------------- | -------------------- |
| `npm run dev`  | 開発サーバーを起動   |
| `npm test`     | テストを実行         |
| `npm run lint` | lint を実行          |

## データベース

スキーマは `db/schema.ts` に定義しています。テーブルは `todos` の1つだけです。

| 列           | 型      | 説明                         |
| ------------ | ------- | ---------------------------- |
| `id`         | integer | 主キー（自動採番）           |
| `title`      | text    | Todo のタイトル              |
| `completed`  | integer | 完了フラグ（boolean として扱う、既定 `false`） |
| `created_at` | text    | 作成日時（既定 `datetime('now')`） |

```sh
npx void db generate  # スキーマ変更からマイグレーションを生成
npx void db migrate   # マイグレーションをローカルDBに適用
npx void db seed      # ローカルDBをリセットして db/seed.ts を投入
```

## ディレクトリ構成

```
db/
  schema.ts      テーブル定義
  seed.ts        シードデータ
  migrations/    生成されたSQLマイグレーション
pages/           サーバーレンダリングされるページ
```

## WSL での注意

WSL で `npm run lint` が `panicked at crates/oxc_allocator/src/pool/fixed_size.rs` で落ちる場合は、PowerShell で次を実行してください（WSL 再起動で元に戻るので毎回必要です）。

```powershell
wsl -d Ubuntu-24.04 -u root sysctl -w vm.overcommit_memory=1
```

`-d` には自分のディストリ名を指定します（`wsl -l -v` で確認できます）。
