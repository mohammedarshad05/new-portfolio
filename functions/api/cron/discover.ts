import type { Env, PagesFunction } from "../../_lib/cf-types";
import { runDiscovery } from "../../_lib/discover";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const secret = env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const result = await runDiscovery(env);
    return Response.json(result, { status: 200 });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Cron discovery failed" },
      { status: 500 },
    );
  }
};
