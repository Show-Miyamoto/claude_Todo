import { useRouter } from "@void/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { auth } from "void/client";
import "./style.css";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const result =
      mode === "signIn"
        ? await auth.signIn.email({ email, password })
        : await auth.signUp.email({ email, password, name: email });
    if (result.error) {
      setError(result.error.message ?? "失敗しました");
      return;
    }
    await router.visit("/");
  }

  return (
    <main className="app">
      <h1>{mode === "signIn" ? "ログイン" : "新規登録"}</h1>
      <form onSubmit={(e) => void submit(e)}>
        <input
          type="email"
          aria-label="メールアドレス"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          aria-label="パスワード"
          placeholder="パスワード（8文字以上）"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <button type="submit">{mode === "signIn" ? "ログイン" : "登録"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}>
        {mode === "signIn" ? "新規登録はこちら" : "ログインはこちら"}
      </button>
    </main>
  );
}
