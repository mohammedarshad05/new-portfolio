import { isValidSession } from "../_lib/auth";
import type { Env, PagesFunction } from "../_lib/cf-types";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  const isLogin = pathname === "/monitor/login";

  // If session secret isn't configured yet, let the page render cleanly so the client shows a clear message
  if (!env.MONITOR_SESSION_SECRET) {
    return context.next();
  }

  const authed = await isValidSession(request, env);

  if (!authed && !isLogin) {
    return Response.redirect(new URL("/monitor/login", url.origin), 302);
  }
  if (authed && isLogin) {
    return Response.redirect(new URL("/monitor", url.origin), 302);
  }

  return context.next();
};
