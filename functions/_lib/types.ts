export type HuntKind = "job" | "freelance";

export type Job = {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean | null;
  source: string;
  url: string;
  kind: HuntKind;
  budget: string | null;
  status: string;
  score: number | null;
  score_reason: string | null;
  contact_email: string | null;
  posted_at: string | null;
  discovered_at: string;
};

export type RunError = { source: string; message: string };

export type Run = {
  id: string;
  kind: string;
  started_at: string;
  ok: boolean | null;
  found: number;
  inserted: number;
  errors: RunError[];
};

export type View = "matched" | "skipped" | "applied" | "all";

export type JobCounts = {
  matched: number;
  skipped: number;
  unscored: number;
  applied: number;
  total: number;
};

export type KindSummary = {
  jobMatched: number;
  freelanceMatched: number;
};

export type JobAnalytics = {
  scoreBuckets: { high: number; mid: number; low: number; unscored: number };
  topSources: { source: string; count: number }[];
  dailyTrend: { label: string; discovered: number; matched: number }[];
};

export type JobsData = {
  error: string | null;
  jobs: Job[];
  filteredTotal: number;
  lastRun: Run | null;
  counts: JobCounts;
  kindSummary?: KindSummary;
  scoredToday: number;
  scoreCap: number | null;
  analytics?: JobAnalytics;
};
