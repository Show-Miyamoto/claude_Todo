import { useRouter } from "@void/react";
import { useState } from "react";
import { auth, fetch, FetchError } from "void/client";
import { z } from "zod";
import { TodoForm } from "../src/components/TodoForm";
import { TodoItem } from "../src/components/TodoItem";
import type { Props } from "./index.server";
import "./style.css";

type Filter = "all" | "active" | "completed";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "すべて" },
  { value: "active", label: "未完了" },
  { value: "completed", label: "完了" },
];

// withValidator が返す 400 の形: { issues: [{ issues: [{ message }] }] }
const validationErrorSchema = z.object({
  issues: z.array(z.object({ issues: z.array(z.object({ message: z.string() })) })),
});

// 400 のときは API が返すバリデーションメッセージ（例: 200文字以内）を出す
function errorMessage(error: unknown): string {
  if (error instanceof FetchError && error.status === 400) {
    const parsed = validationErrorSchema.safeParse(error.data);
    const message = parsed.data?.issues[0]?.issues[0]?.message;
    if (message) {
      return message;
    }
  }
  return "保存に失敗しました";
}

export default function HomePage({ email, todos }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const remaining = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - remaining;
  const visible = todos.filter((todo) =>
    filter === "all" ? true : filter === "active" ? !todo.completed : todo.completed,
  );

  function run<T>(request: () => Promise<T>) {
    setError(null);
    setPending(true);
    request()
      .then(() => router.refresh())
      .catch((error_: unknown) => setError(errorMessage(error_)))
      .finally(() => setPending(false));
  }

  return (
    <main className="app">
      <h1>Todo</h1>
      <p>
        {email}{" "}
        <button
          type="button"
          onClick={() => void auth.signOut().then(() => router.visit("/login"))}
        >
          ログアウト
        </button>
      </p>
      <TodoForm
        disabled={pending}
        onAdd={(title, onSuccess) =>
          run(async () => {
            await fetch("/api/todos", { method: "POST", body: { title } });
            onSuccess();
          })
        }
      />
      {error && <p role="alert">{error}</p>}
      <p>
        残り {remaining} 件{" "}
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </p>
      {visible.length === 0 ? (
        <p>Todo はありません</p>
      ) : (
        <ul>
          {visible.map((todo) => {
            const params = { id: String(todo.id) };
            return (
              <TodoItem
                key={todo.id}
                todo={todo}
                disabled={pending}
                onToggle={() =>
                  run(() =>
                    fetch("/api/todos/[id]", {
                      method: "PATCH",
                      params,
                      body: { completed: !todo.completed },
                    }),
                  )
                }
                onRename={(title) =>
                  run(() => fetch("/api/todos/[id]", { method: "PATCH", params, body: { title } }))
                }
                onDelete={() => {
                  if (window.confirm(`「${todo.title}」を削除しますか？`)) {
                    run(() => fetch("/api/todos/[id]", { method: "DELETE", params }));
                  }
                }}
              />
            );
          })}
        </ul>
      )}
      {todos.length > 0 && (
        <p>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(() => fetch("/api/todos", { method: "PATCH", body: { completed: remaining > 0 } }))
            }
          >
            {remaining > 0 ? "すべて完了" : "すべて未完了に戻す"}
          </button>{" "}
          {completedCount > 0 && (
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (window.confirm(`完了済みの ${completedCount} 件を削除しますか？`)) {
                  run(() =>
                    fetch("/api/todos", { method: "DELETE", query: { completed: "true" } }),
                  );
                }
              }}
            >
              完了済みを削除
            </button>
          )}
        </p>
      )}
    </main>
  );
}
