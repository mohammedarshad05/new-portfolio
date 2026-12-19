import { buildClearSessionCookie } from "../../_lib/auth";
import type { Env, PagesFunction } from "../../_lib/cf-types";

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildClearSessionCookie(request),
        "Cache-Control": "no-store",
      },
    },
  );
};
