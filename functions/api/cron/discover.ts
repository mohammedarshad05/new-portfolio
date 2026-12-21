import type { Env, PagesFunction } from "../../_lib/cf-types";
import { runDiscovery } from "../../_lib/discover";
import type { ScanMode } from "../../_lib/score";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const secret = env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const kindParam = new URL(request.url).searchParams.get("kind");
  const mode: ScanMode =
    kindParam === "freelance" ? "freelance" : kindParam === "job" ? "job" : "all";

  try {
    const result = await runDiscovery(env, mode);
    return Response.json(result, { status: 200 });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Cron discovery failed" },
      { status: 500 },
    );
  }
};
