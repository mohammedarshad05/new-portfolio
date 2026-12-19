import type { Env } from "./cf-types";
import { db } from "./db";
import { SCORE_THRESHOLD } from "./profile";
import { DAILY_SCORE_CAP, scoredToday } from "./score";
import type { Job, JobCounts, JobsData, Run, View } from "./types";

export const PAGE_SIZE = 25;

const NO_COUNTS: JobCounts = { matched: 0, skipped: 0, unscored: 0, applied: 0, total: 0 };

const empty = (error: string): JobsData => ({
  error,
  jobs: [],
  filteredTotal: 0,
  lastRun: null,
  counts: NO_COUNTS,
  scoredToday: 0,
  scoreCap: DAILY_SCORE_CAP,
});

export async function loadJobs(env: Env, view: View, page = 1): Promise<JobsData> {
  try {
    const supabase = db(env);

    const fetchPage = (pageNo: number) => {
      let q = supabase
        .from("jobs")
        .select(
          "id,title,company,location,remote,source,url,status,score,score_reason,contact_email,posted_at,discovered_at",
          { count: "exact" },
        )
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
      supabase.from("jobs").select("status,score"),
      scoredToday(env).catch(() => 0),
    ]);

    let jobs = firstPage;
    const filteredTotal = jobs.count ?? 0;
    const lastPage = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
    if (!jobs.error && page > lastPage) jobs = await fetchPage(lastPage);

    const error = jobs.error ?? runs.error ?? statuses.error;
    if (error) return empty(error.message);

    const counts: JobCounts = { ...NO_COUNTS };
    for (const r of (statuses.data ?? []) as { status: string; score: number | null }[]) {
      counts.total++;
      if (r.status === "applied") counts.applied++;
      else if (r.status === "skipped") counts.skipped++;
      else if (r.score === null) counts.unscored++;
      else if (r.score >= SCORE_THRESHOLD) counts.matched++;
      else counts.skipped++;
    }

    return {
      error: null,
      jobs: jobs.data as Job[],
      filteredTotal,
      lastRun: ((runs.data ?? [])[0] as Run | undefined) ?? null,
      counts,
      scoredToday: scored,
      scoreCap: DAILY_SCORE_CAP,
    };
  } catch (e) {
    return empty(e instanceof Error ? e.message : "Failed to load");
  }
}
