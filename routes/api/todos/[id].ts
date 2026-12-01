import { todoParamsSchema, todos, updateTodoSchema } from "@schema";
import { defineHandler } from "void";
import { requireAuth } from "void/auth";
import { and, db, eq } from "void/db";

export const PATCH = defineHandler.withValidator({
  params: todoParamsSchema,
  body: updateTodoSchema,
})(async (c, { params, body }) => {
  const user = requireAuth(c);
  const [updated] = await db
    .update(todos)
    .set({ completed: body.completed })
    .where(and(eq(todos.id, params.id), eq(todos.userId, user.id)))
    .returning();
  if (!updated) {
    return c.json({ error: "Not found" }, 404);
  }
  return updated;
});

export const DELETE = defineHandler.withValidator({
  params: todoParamsSchema,
})(async (c, { params }) => {
  const user = requireAuth(c);
  const [deleted] = await db.delete(todos).where(and(eq(todos.id, params.id), eq(todos.userId, user.id))).returning();
  if (!deleted) {
    return c.json({ error: "Not found" }, 404);
  }
  return null;
});
