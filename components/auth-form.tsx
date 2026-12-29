"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      const { error } = isRegister
        ? await authClient.signUp.email({ name: String(form.get("name")), email, password })
        : await authClient.signIn.email({ email, password });

      if (error) {
        setError(error.message ?? "Terjadi kesalahan");
        return;
      }

      window.location.replace("/dashboard");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Tidak dapat menghubungi server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const input = "w-full rounded border p-2";

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-20 w-full max-w-sm space-y-3 p-4">
      <h1 className="text-2xl font-bold">{isRegister ? "Daftar" : "Masuk"}</h1>
      {isRegister && <input name="name" placeholder="Nama" required className={input} />}
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input name="password" type="password" placeholder="Password (min. 8)" minLength={8} required className={input} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={loading} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
        {loading ? "Memproses..." : isRegister ? "Daftar" : "Masuk"}
      </button>
      <Link href={isRegister ? "/login" : "/register"} className="block text-sm underline">
        {isRegister ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
      </Link>
    </form>
  );
}