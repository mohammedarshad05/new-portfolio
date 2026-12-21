import type { Env } from "./cf-types";
import { db } from "./db";
import { SCORE_THRESHOLD } from "./profile";
import { DAILY_SCORE_CAP, scoredToday } from "./score";
import type {
  HuntKind,
  Job,
  JobAnalytics,
  JobCounts,
  JobsData,
  KindSummary,
  Run,
  View,
} from "./types";

export const PAGE_SIZE = 25;

const NO_COUNTS: JobCounts = { matched: 0, skipped: 0, unscored: 0, applied: 0, total: 0 };

const EMPTY_ANALYTICS: JobAnalytics = {
  scoreBuckets: { high: 0, mid: 0, low: 0, unscored: 0 },
  topSources: [],
  dailyTrend: [],
};

const empty = (error: string): JobsData => ({
  error,
  jobs: [],
  filteredTotal: 0,
  lastRun: null,
  counts: NO_COUNTS,
  kindSummary: { jobMatched: 0, freelanceMatched: 0 },
  scoredToday: 0,
  scoreCap: DAILY_SCORE_CAP,
  analytics: EMPTY_ANALYTICS,
});

export async function loadJobs(
  env: Env,
  kind: HuntKind,
  view: View,
  page = 1,
): Promise<JobsData> {
  try {
    const supabase = db(env);

    const fetchPage = (pageNo: number) => {
      let q = supabase
        .from("jobs")
        .select(
          "id,title,company,location,remote,source,url,kind,budget,status,score,score_reason,contact_email,posted_at,discovered_at",
          { count: "exact" },
        )
        .eq("kind", kind)
        .order("score", { ascending: false, nullsFirst: false })
        .order("discovered_at", { ascending: false })
        .range((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE - 1);

      if (view === "applied") q = q.eq("status", "applied");
      else if (view === "matched") q = q.eq("status", "new").gte("score", SCORE_THRESHOLD);
      else if (view === "skipped")
        q = q.or(`status.eq.skipped,and(status.eq.new,score.lt.${SCORE_THRESHOLD})`);
      return q;
    };

    const [firstPage, runs, statuses, scored] = await Promise.all([
      fetchPage(page),
      supabase
        .from("runs")
        .select("id,kind,started_at,ok,found,inserted,errors")
        .order("started_at", { ascending: false })
        .limit(1),
      supabase.from("jobs").select("kind,status,score,source,discovered_at"),
      scoredToday(env).catch(() => 0),
    ]);

    let jobs = firstPage;
    const filteredTotal = jobs.count ?? 0;
    const lastPage = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
    if (!jobs.error && page > lastPage) jobs = await fetchPage(lastPage);

    const error = jobs.error ?? runs.error ?? statuses.error;
    if (error) return empty(error.message);

    const counts: JobCounts = { ...NO_COUNTS };
    const kindSummary: KindSummary = { jobMatched: 0, freelanceMatched: 0 };
    const scoreBuckets = { high: 0, mid: 0, low: 0, unscored: 0 };
    const sourceMap = new Map<string, number>();

    const days: { key: string; label: string; discovered: number; matched: number }[] = [];
    const dayIndex = new Map<string, number>();
    const now = new Date();
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - d),
      );
      const key = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
      dayIndex.set(key, days.length);
      days.push({ label, key, discovered: 0, matched: 0 });
    }

    for (const r of (statuses.data ?? []) as {
      kind: string | null;
      status: string;
      score: number | null;
      source: string;
      discovered_at: string;
    }[]) {
      const rowKind: HuntKind = r.kind === "freelance" ? "freelance" : "job";

      if (r.status === "new" && r.score !== null && r.score >= SCORE_THRESHOLD) {
        if (rowKind === "freelance") kindSummary.freelanceMatched++;
        else kindSummary.jobMatched++;
      }

      if (rowKind !== kind) continue;

      counts.total++;
      if (r.status === "applied") counts.applied++;
      else if (r.status === "skipped") counts.skipped++;
      else if (r.score === null) counts.unscored++;
      else if (r.score >= SCORE_THRESHOLD) counts.matched++;
      else counts.skipped++;

      if (r.score === null) scoreBuckets.unscored++;
      else if (r.score >= 80) scoreBuckets.high++;
      else if (r.score >= SCORE_THRESHOLD) scoreBuckets.mid++;
      else scoreBuckets.low++;

      if (r.source) {
        sourceMap.set(r.source, (sourceMap.get(r.source) ?? 0) + 1);
      }

      const dayKey = (r.discovered_at ?? "").slice(0, 10);
      const idx = dayIndex.get(dayKey);
      if (idx !== undefined) {
        days[idx].discovered++;
        if (r.score !== null && r.score >= SCORE_THRESHOLD) {
          days[idx].matched++;
        }
      }
    }

    const topSources = [...sourceMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([source, count]) => ({ source, count }));

    return {
      error: null,
      jobs: jobs.data as Job[],
      filteredTotal,
      lastRun: ((runs.data ?? [])[0] as Run | undefined) ?? null,
      counts,
      kindSummary,
      scoredToday: scored,
      scoreCap: DAILY_SCORE_CAP,
      analytics: {
        scoreBuckets,
        topSources,
        dailyTrend: days.map(({ label, discovered, matched }) => ({
          label,
          discovered,
          matched,
        })),
      },
    };
  } catch (e) {
    return empty(e instanceof Error ? e.message : "Failed to load");
  }
}
