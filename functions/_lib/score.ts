import type { Env } from "./cf-types";
import { db } from "./db";
import {
  PROFILE,
  REQUIRE_CONTACT_EMAIL,
  SCORE_THRESHOLD,
  isCandidate,
} from "./profile";
import { notifyTelegramMatches, type MatchNotification } from "./telegram";

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
export const DAILY_SCORE_CAP: number | null = 75;
const CONCURRENCY = 6;
const DESCRIPTION_LIMIT = 6000;

export type ScanMode = "job" | "freelance" | "all";

type JobRow = {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  url: string;
  kind: "job" | "freelance" | null;
  budget: string | null;
  description: string | null;
  tags: string[] | null;
  contact_email: string | null;
};

type Verdict = {
  score: number;
  reason: string;
  contact_email: string | null;
  pitch: string | null;
};

const SYSTEM = `You screen job and freelance project listings for one candidate and return strict JSON.

${PROFILE}

Rules by listing type:
1) If listing Type is "freelance":
- Work is remote freelance/contract, so ignore country restrictions unless explicitly onsite-only.
- On public freelance marketplaces, budgets of $150-$750 / ₹10,000-₹50,000 and 40-110 bids are normal — do NOT penalize a good technical match below 60 just for normal competition or starter budgets.
- 80-100: strong technical match (React/Next.js/TypeScript, WordPress/ACF Pro, PHP/Symfony, or Figma-to-Code websites) with clear scope and fair budget.
- 60-79: solid web/WordPress/PHP/Next.js project that fits the candidate's skills (including $150-$750 or ₹10k-₹40k builds and normal 40-110 bid counts).
- 0-59: unrelated tech stack (Flutter/native mobile/Python/ML/Java/crypto), absurdly tiny rates ($2-$8/hr or <$50), or huge multi-month ERP scope on a tiny budget.
- For "pitch" (when score >= 60): write a punchy 2-sentence ready-to-send CLIENT PROPOSAL ("Hi, ...") addressing their exact project and flexing the candidate's relevant proof (e.g. Figma-to-code client sites at ORO MEDIA LAB, WordPress/ACF Pro, or Next.js + PostgreSQL system performance). Max 340 chars.

2) If listing Type is "job":
- If it strictly requires local residency/work authorization (e.g. "US Only", "Canada Only", "Must be authorized to work in EU/UK") and does NOT mention visa sponsorship or relocation support, score it <= 25 and state that in "reason".
- 80-100: open remotely to India/worldwide (or offers visa/relocation) AND strongly matches the candidate's Next.js/React/TypeScript or PHP/Symfony/PostgreSQL/WordPress stack at early-to-mid level.
- 60-79: eligible location/visa AND largely fits the stack with minor gaps.
- 0-59: partial/wrong stack, staff/principal level, or location-locked without visa sponsorship.
- For "pitch" (when score >= 60): write a punchy 2-sentence tailored APPLICATION PITCH ("I...") flexing ONLY the candidate's most relevant real proof points for THIS role. Max 340 chars.

Always return:
- "reason": 1 concise sentence explaining fit + location/budget note (max 200 chars).
- "contact_email": recruiting/client email if present in text, or null.
- "pitch": tailored pitch if score >= 60, else null.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    score: { type: "INTEGER" },
    reason: { type: "STRING" },
    contact_email: { type: "STRING", nullable: true },
    pitch: { type: "STRING", nullable: true },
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
    pitch:
      typeof raw.pitch === "string" && raw.pitch.trim().length > 0
        ? raw.pitch.replace(/\s+/g, " ").trim().slice(0, 360)
        : null,
  };
}

async function scoreWithGemini(env: Env, job: JobRow): Promise<Verdict> {
  const key = env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const kind = job.kind === "freelance" ? "freelance" : "job";
  const listing = [
    `Type: ${kind}`,
    `Title: ${job.title}`,
    `Company/Client: ${job.company ?? "unknown"}`,
    kind === "freelance"
      ? `Budget/Terms: ${job.budget ?? "not specified"}`
      : `Location: ${job.location ?? "not stated"}`,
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
            maxOutputTokens: 550,
            temperature: 0.25,
          },
        }),
        signal: AbortSignal.timeout(12_000),
      },
    );

    if (!res.ok) {
      lastError = `${model} -> ${res.status}`;
      continue;
    }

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

function pickBalanced(freelance: JobRow[], fullTime: JobRow[], limit: number): JobRow[] {
  const out: JobRow[] = [];
  let fi = 0;
  let ji = 0;
  while (out.length < limit && (fi < freelance.length || ji < fullTime.length)) {
    if (fi < freelance.length) out.push(freelance[fi++]);
    if (out.length < limit && ji < fullTime.length) out.push(fullTime[ji++]);
  }
  return out;
}

function hasMicroFixedBudget(budget: string): boolean {
  if (!budget || /hourly|\/hr/i.test(budget)) return false;
  const nums = [...budget.matchAll(/([$₹])\s*([\d,]+)/g)].map((m) => ({
    currency: m[1],
    amount: Number(m[2].replace(/,/g, "")),
  }));
  if (nums.length === 0) return false;
  const top = nums[nums.length - 1];
  return top.currency === "₹" ? top.amount > 0 && top.amount < 4000 : top.amount > 0 && top.amount < 50;
}

export async function scorePending(env: Env, mode: ScanMode = "all") {
  const errors: { source: string; message: string }[] = [];
  if (!env.GEMINI_API_KEY) {
    return {
      scored: 0,
      errors: [{ source: "scoring", message: "GEMINI_API_KEY not set; scoring skipped" }],
    };
  }

  const perRunLimit = mode === "all" ? 6 : 8;
  const supabase = db(env);
  let remaining: number;
  try {
    remaining =
      DAILY_SCORE_CAP === null
        ? perRunLimit
        : Math.min(perRunLimit, DAILY_SCORE_CAP - (await scoredToday(env)));
  } catch (e) {
    return {
      scored: 0,
      errors: [{ source: "scoring", message: e instanceof Error ? e.message : String(e) }],
    };
  }
  if (remaining <= 0) return { scored: 0, errors };

  const fetchBucket = (kind: "job" | "freelance") => {
    let q = supabase
      .from("jobs")
      .select("id,title,company,location,url,kind,budget,description,tags,contact_email")
      .eq("kind", kind)
      .eq("status", "new")
      .is("score", null)
      .is("scored_at", null);
    if (REQUIRE_CONTACT_EMAIL) q = q.not("contact_email", "is", null);
    return q.order("discovered_at", { ascending: false }).limit(30);
  };

  let rawFreelance: JobRow[] = [];
  let rawJobs: JobRow[] = [];

  if (mode === "freelance") {
    const res = await fetchBucket("freelance");
    if (res.error) return { scored: 0, errors: [{ source: "scoring", message: res.error.message }] };
    rawFreelance = (res.data ?? []) as JobRow[];
  } else if (mode === "job") {
    const res = await fetchBucket("job");
    if (res.error) return { scored: 0, errors: [{ source: "scoring", message: res.error.message }] };
    rawJobs = (res.data ?? []) as JobRow[];
  } else {
    const [fRes, jRes] = await Promise.all([fetchBucket("freelance"), fetchBucket("job")]);
    if (fRes.error) return { scored: 0, errors: [{ source: "scoring", message: fRes.error.message }] };
    if (jRes.error) return { scored: 0, errors: [{ source: "scoring", message: jRes.error.message }] };
    rawFreelance = (fRes.data ?? []) as JobRow[];
    rawJobs = (jRes.data ?? []) as JobRow[];
  }

  const ineligibleIds: string[] = [];
  const eligibleFreelance: JobRow[] = [];
  const eligibleJobs: JobRow[] = [];

  for (const row of rawFreelance) {
    const budget = row.budget ?? "";
    const bidMatch = budget.match(/(\d+)\s+bids?/i);
    const highBids = bidMatch ? Number(bidMatch[1]) > 120 : false;
    if (
      !highBids &&
      !hasMicroFixedBudget(budget) &&
      isCandidate({
        title: row.title,
        tags: row.tags ?? [],
        location: row.location ?? undefined,
        description: row.description ?? undefined,
        kind: "freelance",
      })
    ) {
      eligibleFreelance.push(row);
    } else {
      ineligibleIds.push(row.id);
    }
  }

  for (const row of rawJobs) {
    if (
      isCandidate({
        title: row.title,
        tags: row.tags ?? [],
        location: row.location ?? undefined,
        description: row.description ?? undefined,
        kind: "job",
      })
    ) {
      eligibleJobs.push(row);
    } else {
      ineligibleIds.push(row.id);
    }
  }

  if (ineligibleIds.length > 0) {
    await supabase
      .from("jobs")
      .update({
        status: "skipped",
        score: 0,
        score_reason: "Skipped: location-restricted or outside target stack",
      })
      .in("id", ineligibleIds);
  }

  const jobs =
    mode === "freelance"
      ? eligibleFreelance.slice(0, remaining)
      : mode === "job"
        ? eligibleJobs.slice(0, remaining)
        : pickBalanced(eligibleFreelance, eligibleJobs, remaining);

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
      try {
        const v = await scoreWithGemini(env, job);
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
            kind: job.kind === "freelance" ? "freelance" : "job",
            budget: job.budget,
            score: v.score,
            reason: v.reason,
            pitch: v.pitch,
            contactEmail: job.contact_email ?? v.contact_email,
          });
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        await supabase.from("jobs").update({ scored_at: null }).eq("id", job.id);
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
