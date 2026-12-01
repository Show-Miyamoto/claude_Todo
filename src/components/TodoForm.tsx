import { useState } from "react";
import type { FormEvent } from "react";

type TodoFormProps = {
  disabled: boolean;
  onAdd: (title: string, onSuccess: () => void) => void;
};

export function TodoForm({ disabled, onAdd }: TodoFormProps) {
  const [title, setTitle] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (disabled) {
      return;
    }
    onAdd(title, () => setTitle(""));
  }

  return (
    <form onSubmit={submit}>
      <input
        aria-label="新しい Todo"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
      />
      <button type="submit" disabled={disabled || !title.trim()}>
        追加
      </button>
    </form>
  );
}
