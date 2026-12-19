import {
  buildSessionCookie,
  signSession,
  verifyPassword,
} from "../../_lib/auth";
import type { Env, PagesFunction } from "../../_lib/cf-types";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.MONITOR_SESSION_SECRET) {
    return Response.json(
      { error: "MONITOR_SESSION_SECRET is not configured in Cloudflare Pages." },
      { status: 500 },
    );
  }
  if (!env.MONITOR_PASSWORD && !env.MONITOR_PASSWORD_HASH) {
    return Response.json(
      { error: "MONITOR_PASSWORD is not configured in Cloudflare Pages." },
      { status: 500 },
    );
  }

  const now = Date.now();
  const key = request.headers.get("cf-connecting-ip") ?? "owner";
  const entry = attempts.get(key);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    return Response.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  const ok = password.length > 0 && (await verifyPassword(password, env));

  if (!ok) {
    const current =
      entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, { ...current, count: current.count + 1 });
    await new Promise((r) => setTimeout(r, 500));
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }

  attempts.delete(key);
  const token = await signSession(env);

  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildSessionCookie(token, request),
        "Cache-Control": "no-store",
      },
    },
  );
};
