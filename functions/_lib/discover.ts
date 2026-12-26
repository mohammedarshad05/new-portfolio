import type { Env } from "./cf-types";
import { db } from "./db";
import { REQUIRE_CONTACT_EMAIL, extractEmail, inferKind, isCandidate } from "./profile";
import { scorePending, type ScanMode } from "./score";
import { arbeitnow } from "./sources/arbeitnow";
import { boards } from "./sources/boards";
import { freelancer } from "./sources/freelancer";
import { himalayas } from "./sources/himalayas";
import { hn } from "./sources/hn";
import { jobicy } from "./sources/jobicy";
import { adzuna, findwork, jooble } from "./sources/keyed";
import { remoteok } from "./sources/remoteok";
import { remotive } from "./sources/remotive";
import type { RawJob, Source } from "./sources/types";
import { weworkremotely } from "./sources/weworkremotely";
import { workingnomads } from "./sources/workingnomads";

const JOB_SOURCES: Source[] = [
  remotive,
  remoteok,
  weworkremotely,
  hn,
  himalayas,
  jobicy,
  workingnomads,
  arbeitnow,
  boards,
  adzuna,
  findwork,
  jooble,
];

const FREELANCE_SOURCES: Source[] = [
  freelancer,
  remotive,
  remoteok,
  weworkremotely,
  himalayas,
  jobicy,
  hn,
  workingnomads,
];

const ALL_SOURCES: Source[] = [
  freelancer,
  remotive,
  remoteok,
  weworkremotely,
  hn,
  himalayas,
  jobicy,
  workingnomads,
  arbeitnow,
  boards,
  adzuna,
  findwork,
  jooble,
];

export async function runDiscovery(env: Env, mode: ScanMode = "all") {
  const supabase = db(env);
  const { data: run, error: runErr } = await supabase
    .from("runs")
    .insert({ kind: mode === "all" ? "discover" : `discover:${mode}` })
    .select("id")
    .single();
  if (runErr) throw runErr;

  const sources =
    mode === "freelance"
      ? FREELANCE_SOURCES
      : mode === "job"
        ? JOB_SOURCES
        : ALL_SOURCES;

  const errors: { source: string; message: string }[] = [];
  const candidates: RawJob[] = [];
  let found = 0;

  const results = await Promise.allSettled(sources.map((s) => s.fetch(env)));
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      errors.push({
        source: sources[i].name,
        message: String((r.reason as { message?: string })?.message ?? r.reason),
      });
      return;
    }
    const jobs = Array.isArray(r.value) ? r.value : r.value.jobs;
    if (!Array.isArray(r.value)) {
      for (const w of r.value.warnings) errors.push({ source: sources[i].name, message: w });
    }
    found += jobs.length;
    candidates.push(...jobs.filter(isCandidate));
  });

  const normalized = candidates
    .map((j) => ({
      ...j,
      kind: inferKind(j),
      contact_email: extractEmail(j.description),
    }))
    .filter((j) => (mode === "all" || j.kind === mode) && (!REQUIRE_CONTACT_EMAIL || j.contact_email));

  const unique = [...new Map(normalized.map((j) => [j.url, j])).values()];

  let toInsert = unique;
  if (unique.length > 0 && unique.length <= 200) {
    const { data: existing } = await supabase
      .from("jobs")
      .select("url")
      .in(
        "url",
        unique.map((j) => j.url),
      );
    if (existing?.length) {
      const seenUrls = new Set(existing.map((r) => r.url));
      toInsert = unique.filter((j) => !seenUrls.has(j.url));
    }
  }

  let inserted = 0;
  if (toInsert.length) {
    const rows = toInsert.map((j) => ({ ...j, tags: j.tags ?? [] }));
    const { data, error } = await supabase
      .from("jobs")
      .upsert(rows, { onConflict: "url", ignoreDuplicates: true })
      .select("id");
    if (error) errors.push({ source: "db", message: error.message });
    else inserted = data?.length ?? 0;
  }

  const scoring = await scorePending(env, mode);
  errors.push(...scoring.errors);

  await supabase
    .from("runs")
    .update({
      finished_at: new Date().toISOString(),
      ok: errors.length === 0,
      found,
      inserted,
      errors,
    })
    .eq("id", run.id);

  return { ok: errors.length === 0, found, inserted, scored: scoring.scored, errors };
}
