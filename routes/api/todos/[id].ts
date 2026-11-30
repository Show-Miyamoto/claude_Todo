import { todoParamsSchema, todos, updateTodoSchema } from "@schema";
import { defineHandler } from "void";
import { db, eq } from "void/db";

export const PATCH = defineHandler.withValidator({
  params: todoParamsSchema,
  body: updateTodoSchema,
})(async (c, { params, body }) => {
  const [updated] = await db
    .update(todos)
    .set({ completed: body.completed })
    .where(eq(todos.id, params.id))
    .returning();
  if (!updated) {
    return c.json({ error: "Not found" }, 404);
  }
  return updated;
});
