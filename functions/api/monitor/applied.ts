import { isValidSession } from "../../_lib/auth";
import type { Env, PagesFunction } from "../../_lib/cf-types";
import { db } from "../../_lib/db";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isValidSession(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: unknown;
    applied?: unknown;
  };
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const applied = Boolean(body.applied);
  if (!id) {
    return Response.json({ error: "Missing job id" }, { status: 400 });
  }

  try {
    const { error } = await db(env)
      .from("jobs")
      .update({
        status: applied ? "applied" : "new",
        applied_at: applied ? new Date().toISOString() : null,
      })
      .eq("id", id);
    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return Response.json({ ok: true }, { status: 200 });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Update failed" },
      { status: 500 },
    );
  }
};
