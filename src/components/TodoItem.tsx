import type { Props } from "../../pages/index.server";

type TodoItemProps = {
  todo: Props["todos"][number];
  onToggle: () => void;
  onDelete: () => void;
};

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className={todo.completed ? "done" : undefined}>
      <input type="checkbox" checked={todo.completed} onChange={onToggle} />
      {todo.title}
      <button type="button" onClick={onDelete}>
        削除
      </button>
    </li>
  );
}
