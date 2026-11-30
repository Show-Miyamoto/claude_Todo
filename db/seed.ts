import { defineSeed } from "void/seed";
import type { todos } from "./schema";

export default defineSeed<{ todos: typeof todos }>(async ({ db, schema }) => {
  await db.insert(schema.todos).values([
    { title: "Voidのドキュメントを読む" },
    { title: "Todoアプリを作る", completed: true },
  ]);
});
