import { createTodoSchema, todos } from "@schema";
import { defineHandler } from "void";
import { requireAuth } from "void/auth";
import { db, eq } from "void/db";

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
