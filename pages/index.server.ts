import { defineHandler } from "void";
import type { InferProps } from "void";
import { fetch } from "void/client";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async () => {
  return { todos: await fetch("/api/todos") };
});
