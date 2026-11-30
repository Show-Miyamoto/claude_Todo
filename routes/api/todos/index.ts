import { createTodoSchema, todos } from "@schema";
import { defineHandler } from "void";
import { db } from "void/db";

export const GET = defineHandler(async () => {
  return await db.select().from(todos).orderBy(todos.completed, todos.id);
});

export const POST = defineHandler.withValidator({
  body: createTodoSchema,
})(async (c, { body }) => {
  const [created] = await db.insert(todos).values(body).returning();
  return c.json(created, 201);
});
