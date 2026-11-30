import { createTodoSchema, todoParamsSchema, updateTodoSchema } from "@schema";
import { describe, expect, it } from "vite-plus/test";

describe("createTodoSchema", () => {
  it("rejects empty or whitespace-only titles", () => {
    expect(createTodoSchema.safeParse({ title: "" }).success).toBe(false);
    expect(createTodoSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("rejects titles longer than 200 characters", () => {
    expect(createTodoSchema.safeParse({ title: "a".repeat(200) }).success).toBe(true);
    expect(createTodoSchema.safeParse({ title: "a".repeat(201) }).success).toBe(false);
  });

  it("trims surrounding whitespace", () => {
    expect(createTodoSchema.parse({ title: "  buy milk  " })).toEqual({ title: "buy milk" });
  });

  it("ignores id and createdAt", () => {
    const result = createTodoSchema.parse({ title: "x", id: 99, createdAt: "2000-01-01" });
    expect(result).toEqual({ title: "x" });
  });
});

describe("updateTodoSchema", () => {
  it("accepts a boolean completed", () => {
    expect(updateTodoSchema.parse({ completed: true })).toEqual({ completed: true });
  });

  it("rejects a non-boolean completed", () => {
    expect(updateTodoSchema.safeParse({ completed: "true" }).success).toBe(false);
    expect(updateTodoSchema.safeParse({ completed: 1 }).success).toBe(false);
    expect(updateTodoSchema.safeParse({}).success).toBe(false);
  });
});

describe("todoParamsSchema", () => {
  it("converts a numeric string id to a number", () => {
    expect(todoParamsSchema.parse({ id: "3" })).toEqual({ id: 3 });
  });

  it("rejects non-numeric, zero, or fractional ids", () => {
    expect(todoParamsSchema.safeParse({ id: "abc" }).success).toBe(false);
    expect(todoParamsSchema.safeParse({ id: "0" }).success).toBe(false);
    expect(todoParamsSchema.safeParse({ id: "1.5" }).success).toBe(false);
  });
});
