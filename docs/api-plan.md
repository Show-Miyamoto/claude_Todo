# API 実装プラン（未着手）

作成: 2026-11-30 / 状態: API 全ステップ完了（ステップ2・3は未コミット）。次は画面から API を呼ぶ部分（別機能）

## 現在地

- 完了: `todos` テーブル（`db/schema.ts`、マイグレーション、seed）、README（commit `9a6c034` で push 済み）
- 次: 画面（`pages/`）から API を呼ぶ部分。着手前にプランを提示して承認を取る
- 参照したドキュメント: `node_modules/void/docs/guide/server-routing.md`、`guide/testing.md`、`guide/database.md`（Schema-Derived Validators）

## エンドポイント（`routes/api/todos/`）

| メソッド | パス | 内容 | レスポンス |
| --- | --- | --- | --- |
| GET | `/api/todos` | 一覧（未完了が先、その中で `id` 昇順） | `Todo[]` |
| POST | `/api/todos` | 追加 `{ title }` | 作成した `Todo`（201） |
| PATCH | `/api/todos/:id` | 完了切り替え `{ completed }` | 更新後の `Todo` / 404 |
| DELETE | `/api/todos/:id` | 削除 | 204 / 404 |

- `routes/api/todos/index.ts` … GET, POST
- `routes/api/todos/[id].ts` … PATCH, DELETE
- 404 判定は `.returning()` の結果が空かどうかで行う

## バリデーション（`db/schema.ts` に追加）

`void/drizzle-zod` でスキーマから派生させる（zod は導入済み、依存追加なし）。

- `createTodoSchema`: `title` のみ受け付け。trim して 1〜200 文字。`id` / `createdAt` は受け付けない
- `updateTodoSchema`: `{ completed: boolean }` のみ
- `todoParamsSchema`: `id` を正の整数に変換（`z.coerce.number().int().positive()`）
- 不正な入力は `defineHandler.withValidator()` が自動で 400 を返す

## テスト（`tests/todos.test.ts`）

テストは Node で動き DB は使えない（使うなら `vi.mock`）。テストはバリデーションを対象にする。
`vite-plus/test` から import する。`routes/` や `pages/` の中にテストを置かない（ルートとして扱われる）。

- `title` が空文字や空白だけならはじく
- 201 文字以上ならはじく
- 前後の空白を削る
- `id` や `createdAt` を渡しても無視される
- `completed` が boolean でなければはじく
- `id` が `"abc"` や `"0"` ならはじく

API の実際の動作は `npm run dev` + `curl` で手動確認する。

## 進め方（1機能ずつ。各ステップで test → lint → curl で確認）

1. [x] 一覧と追加（GET と POST、`createTodoSchema`、そのテスト）
2. [x] 完了切り替え（PATCH、`updateTodoSchema` と `todoParamsSchema`、そのテスト）
3. [x] 削除（DELETE）

画面（`pages/`）から API を呼ぶ部分は別機能として後で扱う。

## 再開時の注意

- WSL を再起動していたら、lint の前に PowerShell で `wsl -d Ubuntu-24.04 -u root sysctl -w vm.overcommit_memory=1` を実行する（`-d` を付けないと既定のディストリにしか効かない）
- Dependabot の中程度の脆弱性（esbuild <=0.24.2、drizzle-kit 経由）は `package.json` の `overrides` で esbuild を 0.25.12 に固定して解消済み（2026-11-30）: https://github.com/Show-Miyamoto/claude_Todo/security/dependabot/1
