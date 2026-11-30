import { createTodoSchema } from "@schema";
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
