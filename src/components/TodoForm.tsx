import { useState } from "react";
import type { FormEvent } from "react";

type TodoFormProps = {
  onAdd: (title: string, onSuccess: () => void) => void;
};

export function TodoForm({ onAdd }: TodoFormProps) {
  const [title, setTitle] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    onAdd(title, () => setTitle(""));
  }

  return (
    <form onSubmit={submit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
      <button type="submit" disabled={!title.trim()}>
        追加
      </button>
    </form>
  );
}
