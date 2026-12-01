import { createTodoSchema, deleteTodosQuerySchema, todos, updateAllTodosSchema } from "@schema";
import { defineHandler } from "void";
import { requireAuth } from "void/auth";
import { and, db, eq } from "void/db";

export const GET = defineHandler(async (c) => {
  const user = requireAuth(c);
  return await db
    .select()
    .from(todos)
    .where(eq(todos.userId, user.id))
    .orderBy(todos.completed, todos.id);
});

export const POST = defineHandler.withValidator({
  body: createTodoSchema,
})(async (c, { body }) => {
  const user = requireAuth(c);
  const [created] = await db
    .insert(todos)
    .values({ ...body, userId: user.id })
    .returning();
  return c.json(created, 201);
});

// すべて完了にする / 未完了に戻す
export const PATCH = defineHandler.withValidator({
  body: updateAllTodosSchema,
})(async (c, { body }) => {
  const user = requireAuth(c);
  return await db
    .update(todos)
    .set({ completed: body.completed })
    .where(eq(todos.userId, user.id))
    .returning();
});

// 完了済みを削除（?completed=true が必須）
export const DELETE = defineHandler.withValidator({
  query: deleteTodosQuerySchema,
})(async (c) => {
  const user = requireAuth(c);
  await db.delete(todos).where(and(eq(todos.userId, user.id), eq(todos.completed, true)));
  return null;
});
