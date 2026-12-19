import type { Env } from "./cf-types";
import { db } from "./db";
import { PROFILE, REQUIRE_CONTACT_EMAIL, SCORE_THRESHOLD } from "./profile";
import { notifyTelegramMatches, type MatchNotification } from "./telegram";

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"];
export const DAILY_SCORE_CAP: number | null = 20;
const PER_RUN_LIMIT = 6;
const CONCURRENCY = 3;
const DESCRIPTION_LIMIT = 6000;

type JobRow = {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  url: string;
  description: string | null;
  tags: string[] | null;
  contact_email: string | null;
};

type Verdict = { score: number; reason: string; contact_email: string | null };

const SYSTEM = `You screen job listings for one candidate and return strict JSON.

${PROFILE}

Score 0-100 how well the candidate fits the role's technical requirements. Judge ONLY the technical and stack side; ignore whether the job is remote, where it is based, time zones, visas and salary.
- 80-100: primarily a frontend or React/Next.js/WordPress web role matching the candidate's stack and experience level.
- 60-79: largely in the stack with minor gaps.
- 30-59: partial stack overlap or notably higher seniority.
- 0-29: wrong stack, pure backend/AI/infra, or staff/principal level.

Keep "reason" to 1 concise sentence (max 200 chars). Extract "contact_email" as a string if an application/recruiting email appears in the listing, or null.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    score: { type: "INTEGER" },
    reason: { type: "STRING" },
    contact_email: { type: "STRING", nullable: true },
  },
  required: ["score", "reason"],
};

function parseVerdict(text: string): Verdict {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON in Gemini response");
  const raw = JSON.parse(text.slice(start, end + 1));
  const score = Math.max(0, Math.min(100, Math.round(Number(raw.score))));
  if (!Number.isFinite(score)) throw new Error("bad score");
  return {
    score,
    reason: String(raw.reason ?? "").slice(0, 200),
    contact_email:
      typeof raw.contact_email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.contact_email)
        ? raw.contact_email
        : null,
  };
}

async function scoreWithGemini(env: Env, job: JobRow, onResponse: () => void): Promise<Verdict> {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const listing = [
    `Title: ${job.title}`,
    `Company: ${job.company ?? "unknown"}`,
    `Location: ${job.location ?? "not stated"}`,
    job.tags?.length ? `Tags: ${job.tags.join(", ")}` : "",
    "",
    (job.description ?? "").slice(0, DESCRIPTION_LIMIT),
  ].join("\n");

  let lastError = "";
  for (const model of GEMINI_MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: "user", parts: [{ text: listing }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: SCHEMA,
            maxOutputTokens: 400,
            temperature: 0.2,
          },
        }),
        signal: AbortSignal.timeout(20_000),
      },
    );

    if (!res.ok) {
      lastError = `${model} -> ${res.status}`;
      continue;
    }

    onResponse();
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => p.text && !p.thought)
      .map((p) => p.text)
      .join("");
    return parseVerdict(text);
  }

  throw new Error(lastError || "Gemini scoring failed");
}

function startOfUtcDay() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function scoredToday(env: Env) {
  const { count, error } = await db(env)
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .gte("scored_at", startOfUtcDay());
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function scorePending(env: Env) {
  const errors: { source: string; message: string }[] = [];
  if (!env.GEMINI_API_KEY) {
    return {
      scored: 0,
      errors: [{ source: "scoring", message: "GEMINI_API_KEY not set; scoring skipped" }],
    };
  }

  const supabase = db(env);
  let remaining: number;
  try {
    remaining =
      DAILY_SCORE_CAP === null
        ? PER_RUN_LIMIT
        : Math.min(PER_RUN_LIMIT, DAILY_SCORE_CAP - (await scoredToday(env)));
  } catch (e) {
    return {
      scored: 0,
      errors: [{ source: "scoring", message: e instanceof Error ? e.message : String(e) }],
    };
  }
  if (remaining <= 0) return { scored: 0, errors };

  let query = supabase
    .from("jobs")
    .select("id,title,company,location,url,description,tags,contact_email")
    .eq("status", "new")
    .is("score", null)
    .is("scored_at", null);
  if (REQUIRE_CONTACT_EMAIL) query = query.not("contact_email", "is", null);

  const { data, error } = await query.order("discovered_at", { ascending: false }).limit(remaining);
  if (error) return { scored: 0, errors: [{ source: "scoring", message: error.message }] };

  const jobs = (data ?? []) as JobRow[];
  if (!jobs.length) return { scored: 0, errors };

  const claimedAt = new Date().toISOString();
  const { error: claimErr } = await supabase
    .from("jobs")
    .update({ scored_at: claimedAt })
    .in(
      "id",
      jobs.map((j) => j.id),
    );
  if (claimErr) return { scored: 0, errors: [{ source: "scoring", message: claimErr.message }] };

  let scored = 0;
  let next = 0;
  const newMatches: MatchNotification[] = [];

  async function worker() {
    while (next < jobs.length) {
      const job = jobs[next++];
      let called = false;
      try {
        const v = await scoreWithGemini(env, job, () => (called = true));
        const { error: upErr } = await supabase
          .from("jobs")
          .update({
            score: v.score,
            score_reason: v.reason,
            contact_email: job.contact_email ?? v.contact_email,
          })
          .eq("id", job.id);
        if (upErr) throw new Error(upErr.message);
        scored++;
        if (v.score >= SCORE_THRESHOLD) {
          newMatches.push({
            id: job.id,
            title: job.title,
            company: job.company,
            location: job.location,
            url: job.url,
            score: v.score,
            reason: v.reason,
          });
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        if (!called) await supabase.from("jobs").update({ scored_at: null }).eq("id", job.id);
        if (errors.length < 3) {
          errors.push({ source: "scoring", message: `${job.title}: ${message}` });
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, worker));

  if (newMatches.length > 0) {
    newMatches.sort((a, b) => b.score - a.score);
    const tg = await notifyTelegramMatches(env, newMatches);
    if (tg.error) errors.push({ source: "telegram", message: tg.error });
  }

  return { scored, errors };
}
