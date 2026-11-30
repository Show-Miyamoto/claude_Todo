# 画面から API を呼ぶ（UI プラン）

作成: 2026-11-30 / 状態: 実装済み・test と lint は通過・ブラウザでの手動確認OK（2026-11-30）

## 方針

- 既存の `/api/todos` を `void/client` の typed fetch で呼ぶ。ページ専用の action は使わない（API と同じ DB 処理を二重に書かないため）
- 一覧は loader で取得する。SSR 中の `fetch()` は HTTP を通らず API を直接呼ぶ
- 追加・切り替え・削除のあとは `useRouter().refresh()` で loader を再実行する。画面側で状態を二重に持たない
- 依存パッケージの追加なし。画面のテストは書かない（Testing Library が必要になるため）。動作はブラウザで手動確認する

## ファイル

- `pages/index.server.ts` … `loader` が `{ todos }` を返す。型は `InferProps`
- `pages/index.tsx` … API 呼び出し・`router.refresh()`・失敗時に1行のエラー表示。下の2つのコンポーネントを並べる
- `src/components/TodoForm.tsx` … 追加フォーム（`maxLength=200`、空白だけなら押せない）。入力中の文字はこの中の state で持つ
- `src/components/TodoItem.tsx` … 1件分（チェックボックスで PATCH、削除ボタンで DELETE）。`todo` の型は loader から推論した `Props["todos"][number]`
- コンポーネントを `pages/` に置かないのは、`pages/` の下のファイルがページ（URL）として扱われるため
- `pages/style.css` … 完了した Todo に `.done`（取り消し線）

## 参照したドキュメント

`node_modules/void/docs/guide/pages-routing/overview.md`、`loaders.md`、`actions-and-forms.md`、`guide/typed-fetch.md`、`reference/api/pages.md`（`useRouter`）

## 手動確認の手順（`npm run dev` → http://localhost:5173/）

1. seed の2件が表示され、「Todoアプリを作る」に取り消し線が付いている
2. 文字を入力して「追加」→ 一覧の末尾に増え、入力欄が空になる
3. 空白だけでは「追加」を押せない
4. チェックボックスで取り消し線が付いたり外れたりする
5. 「削除」で一覧から消える
6. ページを再読み込みしても 2〜5 の結果が残っている
