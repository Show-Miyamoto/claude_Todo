import { userTable } from "@auth-schema";
import { sql } from "void/db";
import { integer, sqliteTable, text } from "void/schema-d1";
import { createInsertSchema } from "void/drizzle-zod";
import { z } from "zod";

export const todos = sqliteTable("todos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id, { onDelete: "cascade" }),
});

export const createTodoSchema = createInsertSchema(todos, {
  title: (schema) => schema.trim().min(1).max(200),
}).pick({ title: true });

export const updateTodoSchema = z.object({ completed: z.boolean() });

export const todoParamsSchema = z.object({ id: z.coerce.number().int().positive() });
