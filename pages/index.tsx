import { useRouter } from "@void/react";
import { useState } from "react";
import { fetch } from "void/client";
import { TodoForm } from "../src/components/TodoForm";
import { TodoItem } from "../src/components/TodoItem";
import type { Props } from "./index.server";
import "./style.css";

export default function HomePage({ todos }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  function run<T>(request: () => Promise<T>) {
    setError(null);
    request()
      .then(() => router.refresh())
      .catch(() => setError("保存に失敗しました"));
  }

  return (
    <main className="app">
      <h1>Todo</h1>
      <TodoForm
        onAdd={(title, onSuccess) =>
          run(async () => {
            await fetch("/api/todos", { method: "POST", body: { title } });
            onSuccess();
          })
        }
      />
      {error && <p role="alert">{error}</p>}
      <ul>
        {todos.map((todo) => {
          const params = { id: String(todo.id) };
          return (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() =>
                run(() =>
                  fetch("/api/todos/[id]", {
                    method: "PATCH",
                    params,
                    body: { completed: !todo.completed },
                  }),
                )
              }
              onDelete={() => run(() => fetch("/api/todos/[id]", { method: "DELETE", params }))}
            />
          );
        })}
      </ul>
    </main>
  );
}
