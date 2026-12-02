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

WSL で `npm run lint` が `panicked at crates/oxc_allocator/src/pool/fixed_size.rs` で落ちる場合は、WSL のターミナルで次を一度だけ実行してください（systemd が有効なら、WSL の起動時に毎回適用されます）。

```sh
echo 'vm.overcommit_memory = 1' | sudo tee /etc/sysctl.d/60-overcommit.conf
sudo sysctl -p /etc/sysctl.d/60-overcommit.conf
```

`cat /proc/sys/vm/overcommit_memory` が `1` なら有効です。この設定は WSL 全体に効きます。
