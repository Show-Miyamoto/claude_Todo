import { readdirSync, readFileSync } from "node:fs";
import { todos } from "@schema";
import { drizzle } from "drizzle-orm/d1";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { Hono } from "hono";
import type { Handler } from "hono";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { convertReturnValue } from "void/response";
import { DELETE as deleteTodo, PATCH as updateTodo } from "../routes/api/todos/[id]";
import {
  DELETE as deleteCompletedTodos,
  GET as listTodos,
  PATCH as updateAllTodos,
  POST as createTodo,
} from "../routes/api/todos/index";

// テスト専用の D1（メモリ上）。開発用の D1 には触らない。
type TestDb = { current?: DrizzleD1Database };
const testDb = vi.hoisted((): TestDb => ({}));

vi.mock("void/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get db() {
    return testDb.current;
  },
}));

const MIGRATIONS_DIR = "db/migrations";
let mf: Miniflare;
let d1: Awaited<ReturnType<Miniflare["getD1Database"]>>;
let db: DrizzleD1Database;

beforeAll(async () => {
  mf = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch() { return new Response(); } }",
      d1Databases: ["DB"],
    }),
  );
  d1 = await mf.getD1Database("DB");
  const files = readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith(".sql")).sort();
  for (const file of files) {
    const statements = readFileSync(`${MIGRATIONS_DIR}/${file}`, "utf8").split("--> statement-breakpoint");
    for (const statement of statements) {
      await d1.prepare(statement).run();
    }
  }
  for (const id of ["alice", "bob"]) {
    await d1
      .prepare("INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt) VALUES (?, ?, ?, 0, 0, 0)")
      .bind(id, id, `${id}@example.com`)
      .run();
  }
  db = drizzle(d1);
  testDb.current = db;
}, 30_000);

afterAll(async () => {
  await mf?.dispose();
});

// id 1〜3 は alice、4〜5 は bob
beforeEach(async () => {
  await db.delete(todos);
  await db.insert(todos).values([
    { id: 1, title: "a-done", completed: true, userId: "alice" },
    { id: 2, title: "a-open", userId: "alice" },
    { id: 3, title: "a-open2", userId: "alice" },
    { id: 4, title: "b-done", completed: true, userId: "bob" },
    { id: 5, title: "b-open", userId: "bob" },
  ]);
});

// Void のルーターと同じく、ハンドラの戻り値を Response に変換する
function toHono(handler: unknown): Handler {
  if (!isHandler(handler)) {
    throw new Error("handler must be a function");
  }
  return async (c, next) => convertReturnValue(await handler(c, next));
}

function isHandler(value: unknown): value is Handler {
  return typeof value === "function";
}

function request(user: string | null, method: string, path: string, body?: unknown) {
  const app = new Hono<{ Variables: { user: unknown } }>();
  app.use(async (c, next) => {
    if (user) {
      c.set("user", { id: user });
    }
    await next();
  });
  app.get("/api/todos", toHono(listTodos));
  app.post("/api/todos", toHono(createTodo));
  app.patch("/api/todos", toHono(updateAllTodos));
  app.delete("/api/todos", toHono(deleteCompletedTodos));
  app.patch("/api/todos/:id", toHono(updateTodo));
  app.delete("/api/todos/:id", toHono(deleteTodo));
  return app.request(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function allTodos() {
  return await db.select().from(todos).orderBy(todos.id);
}

async function todoIds() {
  return (await allTodos()).map((todo) => todo.id);
}

describe("without login", () => {
  it.each([
    ["GET", "/api/todos", undefined],
    ["POST", "/api/todos", { title: "x" }],
    ["PATCH", "/api/todos", { completed: true }],
    ["DELETE", "/api/todos?completed=true", undefined],
    ["PATCH", "/api/todos/1", { completed: false }],
    ["DELETE", "/api/todos/1", undefined],
  ])("%s %s returns 401 and changes nothing", async (method, path, body) => {
    const before = await allTodos();
    expect((await request(null, method, path, body)).status).toBe(401);
    expect(await allTodos()).toEqual(before);
  });
});

describe("GET /api/todos", () => {
  it("returns only my todos, incomplete first", async () => {
    const res = await request("alice", "GET", "/api/todos");
    expect(res.status).toBe(200);
    const list = await res.json<Array<{ id: number }>>();
    expect(list.map((todo) => todo.id)).toEqual([2, 3, 1]);
  });
});

describe("POST /api/todos", () => {
  it("creates a todo owned by me even if the body has another userId", async () => {
    const res = await request("alice", "POST", "/api/todos", { title: " new ", userId: "bob" });
    expect(res.status).toBe(201);
    const created = await res.json<{ id: number }>();
    expect(created).toMatchObject({ title: "new", completed: false, userId: "alice" });
    const saved = (await allTodos()).find((todo) => todo.id === created.id);
    expect(saved).toEqual(created);
  });

  it("returns 400 for an empty title and creates nothing", async () => {
    expect((await request("alice", "POST", "/api/todos", { title: " " })).status).toBe(400);
    expect(await todoIds()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("PATCH /api/todos", () => {
  it("updates all of my todos and none of the others", async () => {
    const bobBefore = (await allTodos()).filter((todo) => todo.userId === "bob");
    expect((await request("alice", "PATCH", "/api/todos", { completed: true })).status).toBe(200);
    const after = await allTodos();
    expect(after.filter((todo) => todo.userId === "alice").map((todo) => todo.completed)).toEqual([true, true, true]);
    expect(after.filter((todo) => todo.userId === "bob")).toEqual(bobBefore);
  });
});

describe("DELETE /api/todos", () => {
  it("deletes only my completed todos", async () => {
    expect((await request("alice", "DELETE", "/api/todos?completed=true")).status).toBe(204);
    expect(await todoIds()).toEqual([2, 3, 4, 5]);
  });

  it("returns 400 without completed=true and deletes nothing", async () => {
    expect((await request("alice", "DELETE", "/api/todos")).status).toBe(400);
    expect(await todoIds()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("PATCH /api/todos/:id", () => {
  it("updates only the given todo", async () => {
    const before = await allTodos();
    const res = await request("alice", "PATCH", "/api/todos/2", { title: "renamed", completed: true });
    expect(res.status).toBe(200);
    const updated = { ...before[1], title: "renamed", completed: true };
    expect(await res.json()).toEqual(updated);
    expect(await allTodos()).toEqual(before.map((todo) => (todo.id === 2 ? updated : todo)));
  });

  it.each([
    ["another user's todo", 5],
    ["a missing todo", 999],
  ])("returns 404 for %s and changes nothing", async (_label, id) => {
    const before = await allTodos();
    expect((await request("alice", "PATCH", `/api/todos/${id}`, { title: "x" })).status).toBe(404);
    expect(await allTodos()).toEqual(before);
  });
});

describe("DELETE /api/todos/:id", () => {
  it("deletes only the given todo", async () => {
    expect((await request("alice", "DELETE", "/api/todos/2")).status).toBe(204);
    expect(await todoIds()).toEqual([1, 3, 4, 5]);
  });

  it.each([
    ["another user's todo", 5],
    ["a missing todo", 999],
  ])("returns 404 for %s and deletes nothing", async (_label, id) => {
    expect((await request("alice", "DELETE", `/api/todos/${id}`)).status).toBe(404);
    expect(await todoIds()).toEqual([1, 2, 3, 4, 5]);
  });
});
