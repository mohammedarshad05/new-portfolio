import { isValidSession } from "../../_lib/auth";
import type { Env, PagesFunction } from "../../_lib/cf-types";
import { loadJobs } from "../../_lib/queries";
import type { View } from "../../_lib/types";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isValidSession(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const rawView = url.searchParams.get("view");
  const view: View =
    rawView === "skipped" || rawView === "applied" || rawView === "all"
      ? rawView
      : "matched";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);

  const data = await loadJobs(env, view, page);
  return Response.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
};
