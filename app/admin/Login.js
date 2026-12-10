"use client";
import { useActionState } from "react";
import { login } from "./actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <main className="login">
      <form action={action} className="card">
        <h1>Masuk Admin</h1>
        <input type="password" name="password" placeholder="Password admin" autoFocus required />
        {state?.error && <p className="err">{state.error}</p>}
        <button className="btn primary" disabled={pending}>{pending ? "Masuk…" : "Masuk"}</button>
        <a href="/" className="back">← Kembali ke website</a>
      </form>
    </main>
  );
}
