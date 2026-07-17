"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { loginLocal, registerLocal } from "@/lib/auth/localStore";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result =
        mode === "login" ? await loginLocal(username, password) : await registerLocal(username, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setUser(result.user);
      router.push("/");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="hud-panel mx-auto w-full max-w-md rounded-lg p-6 sm:p-8">
      <p className="font-pixel text-[10px] text-sky-soft">PLAYER ACCESS</p>
      <h1 className="font-pixel mt-3 text-sm text-white sm:text-base">
        {mode === "login" ? "LOGIN" : "REGISTER"}
      </h1>
      <p className="mt-2 font-mono-hud text-lg text-white/75">
        Username + password, saved in this browser (LocalStorage). No server account.
      </p>

      <label className="mt-6 block font-mono-hud text-base text-sky-soft" htmlFor="username">
        Username
      </label>
      <input
        id="username"
        name="username"
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="mt-1 w-full rounded border border-hud/30 bg-void px-3 py-2 font-mono-hud text-xl text-white outline-none transition-colors focus:border-hud"
        required
        minLength={3}
        maxLength={20}
        pattern="[A-Za-z0-9_]+"
      />

      <label className="mt-4 block font-mono-hud text-base text-sky-soft" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 w-full rounded border border-hud/30 bg-void px-3 py-2 font-mono-hud text-xl text-white outline-none transition-colors focus:border-hud"
        required
        minLength={4}
        maxLength={64}
      />

      {error && <p className="mt-4 font-mono-hud text-lg text-alert">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="btn-solid btn-orange mt-6 w-full py-3 font-pixel text-[10px] disabled:opacity-60"
      >
        {busy ? "..." : mode === "login" ? "ENTER ARCADE" : "CREATE PLAYER"}
      </button>

      <p className="mt-5 font-mono-hud text-lg text-white/60">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="text-hud hover:text-sky-soft">
              Register
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link href="/login" className="text-hud hover:text-sky-soft">
              Login
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
