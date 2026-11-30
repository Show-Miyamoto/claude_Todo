import { useRouter } from "@void/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { fetch } from "void/client";
import type { Props } from "./index.server";
import "./style.css";

export default function HomePage({ todos }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  function run<T>(request: () => Promise<T>) {
    setError(null);
    request()
      .then(() => router.refresh())
      .catch(() => setError("保存に失敗しました"));
  }

  function add(e: FormEvent) {
    e.preventDefault();
    run(async () => {
      await fetch("/api/todos", { method: "POST", body: { title } });
      setTitle("");
    });
  }

  return (
    <main className="app">
      <h1>Todo</h1>
      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        <button type="submit" disabled={!title.trim()}>追加</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul>
        {todos.map((todo) => {
          const params = { id: String(todo.id) };
          return (
            <li key={todo.id} className={todo.completed ? "done" : undefined}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() =>
                  run(() =>
                    fetch("/api/todos/[id]", {
                      method: "PATCH",
                      params,
                      body: { completed: !todo.completed },
                    }),
                  )
                }
              />
              {todo.title}
              <button type="button" onClick={() => run(() => fetch("/api/todos/[id]", { method: "DELETE", params }))}>
                削除
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
