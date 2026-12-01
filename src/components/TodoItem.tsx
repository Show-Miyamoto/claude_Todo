import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Props } from "../../pages/index.server";

type TodoItemProps = {
  todo: Props["todos"][number];
  disabled: boolean;
  onToggle: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
};

export function TodoItem({ todo, disabled, onToggle, onRename, onDelete }: TodoItemProps) {
  const titleId = `todo-title-${todo.id}`;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const cancelled = useRef(false);

  function startEdit() {
    if (disabled) {
      return;
    }
    setDraft(todo.title);
    setEditing(true);
  }

  function finishEdit() {
    setEditing(false);
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    if (draft.trim() !== todo.title) {
      onRename(draft);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === "Escape") {
      cancelled.current = true;
    }
    if (e.key === "Enter" || e.key === "Escape") {
      e.currentTarget.blur();
    }
  }

  return (
    <li className={todo.completed ? "done" : undefined}>
      <input
        type="checkbox"
        aria-labelledby={titleId}
        checked={todo.completed}
        disabled={disabled}
        onChange={onToggle}
      />
      {editing ? (
        <input
          id={titleId}
          aria-label="タイトルを編集"
          value={draft}
          maxLength={200}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={finishEdit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span id={titleId} onDoubleClick={startEdit}>
          {todo.title}
        </span>
      )}
      <button type="button" aria-label={`${todo.title}を削除`} disabled={disabled} onClick={onDelete}>
        削除
      </button>
    </li>
  );
}
