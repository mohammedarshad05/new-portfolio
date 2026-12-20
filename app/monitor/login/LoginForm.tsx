"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setPending(true);

    try {
      const res = await fetch("/api/monitor/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.status === 404) {
        setError(
          "Local Next.js dev doesn't run Cloudflare Functions. Run 'npm run dev:cf' to log in locally.",
        );
        setPending(false);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Incorrect password.");
        setPending(false);
        return;
      }

      router.replace("/monitor");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  };

  return (
    <div className="mt-[12vh] w-full max-w-[400px]">
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-2xs">
          <Lock size={12} className="text-[#F29A4A]" aria-hidden="true" />
          Private Dashboard
        </span>
        <h1 className="mt-3 font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-[#07080f]">
          Monitor<span className="text-[#F29A4A]">.</span>
        </h1>
      </div>

      <div
        className={`rounded-2xl border bg-white p-6 shadow-[0_6px_24px_rgba(7,8,15,0.05)] transition-colors ${
          error ? "border-red-300" : "border-zinc-200/90"
        }`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter monitor password"
              required
              autoFocus
              disabled={pending}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "password-error" : undefined}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-2.5 text-sm text-[#07080f] transition-colors outline-none focus:border-[#F29A4A] focus:bg-white focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            {error && (
              <p className="mt-2 text-xs font-medium text-red-600" id="password-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F29A4A] px-5 py-2.5 font-[var(--font-display)] text-sm font-bold text-[#07080f] shadow-[0_4px_14px_rgba(242,154,74,0.3)] transition-all hover:-translate-y-0.5 hover:bg-[#eb8d36] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              "Checking..."
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={15} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
