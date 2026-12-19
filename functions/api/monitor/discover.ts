import { isValidSession } from "../../_lib/auth";
import type { Env, PagesFunction } from "../../_lib/cf-types";
import { runDiscovery } from "../../_lib/discover";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isValidSession(request, env))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runDiscovery(env);
    return Response.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Discovery failed" },
      { status: 500 },
    );
  }
};
