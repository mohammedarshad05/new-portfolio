"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart2, Clock, ExternalLink, Filter, Mail, Search } from "lucide-react";
import type { HuntKind, Job, JobCounts, View } from "@/lib/monitor/types";
import { AppliedToggle } from "./AppliedToggle";

type Props = {
  kind: HuntKind;
  jobs: Job[];
  view: View;
  page: number;
  filteredTotal: number;
  pageSize: number;
  counts: JobCounts;
  hasError: boolean;
  lastCheckedAt: string | null;
  scoredToday: number;
  scoreCap: number | null;
  loading: boolean;
  onToggleApplied: (id: string, applied: boolean) => Promise<void>;
};

const TABS: { view: View; label: string }[] = [
  { view: "matched", label: "Matched" },
  { view: "skipped", label: "Skipped" },
  { view: "applied", label: "Applied" },
  { view: "all", label: "All" },
];

function href(kind: HuntKind, view: View, page = 1) {
  const q = new URLSearchParams();
  if (kind !== "job") q.set("kind", kind);
  if (view !== "matched") q.set("view", view);
  if (page > 1) q.set("page", String(page));
  const qs = q.toString();
  return qs ? `/monitor?${qs}` : "/monitor";
}

function pageWindow(page: number, pages: number) {
  const nums = new Set([1, pages, page - 1, page, page + 1]);
  return [...nums].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
}

function scoreBadgeStyle(score: number): string {
  if (score >= 85) return "bg-emerald-500 text-white";
  if (score >= 60) return "bg-blue-500 text-white";
  return "bg-zinc-200 text-zinc-700";
}

export function JobsTable({
  kind,
  jobs,
  view,
  page,
  filteredTotal,
  pageSize,
  counts,
  hasError,
  lastCheckedAt,
  scoredToday,
  scoreCap,
  loading,
  onToggleApplied,
}: Props) {
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");

  const tabCounts: Record<View, number> = {
    matched: counts.matched,
    skipped: counts.skipped,
    applied: counts.applied,
    all: counts.total,
  };

  const availableSources = useMemo(() => {
    const set = new Set(jobs.map((j) => j.source).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [jobs]);

  const visibleJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (sourceFilter === "has_email" && !j.contact_email) return false;
      if (
        sourceFilter !== "all" &&
        sourceFilter !== "has_email" &&
        j.source !== sourceFilter
      ) {
        return false;
      }
      if (!q) return true;
      return `${j.title} ${j.company ?? ""} ${j.location ?? ""} ${j.budget ?? ""} ${j.source} ${j.score_reason ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, query, sourceFilter]);

  const isFreelance = kind === "freelance";
  const cap = scoreCap ?? 20;
  const pct = Math.round((scoredToday / cap) * 100);
  const pages = Math.max(1, Math.ceil(filteredTotal / pageSize));
  const current = Math.min(page, pages);
  const from = filteredTotal === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, filteredTotal);

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_2px_12px_rgba(7,8,15,0.03)]">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1 rounded-full bg-[#F29A4A]" aria-hidden="true" />
          <h2 className="font-[var(--font-display)] text-lg font-extrabold text-[#07080f]">
            {isFreelance ? "Freelance Projects" : "Jobs"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative flex items-center">
            <Search
              size={14}
              className="pointer-events-none absolute left-3.5 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isFreelance ? "Search projects…" : "Search jobs…"}
              aria-label={isFreelance ? "Search projects" : "Search jobs"}
              className="w-52 rounded-full border border-zinc-200 bg-zinc-50/70 py-1.5 pr-4 pl-9 text-xs text-[#07080f] outline-none transition-colors focus:border-[#F29A4A] focus:bg-white focus-visible:outline-none sm:w-64"
            />
          </label>

          <label className="relative inline-flex items-center">
            <Filter
              size={13}
              className="pointer-events-none absolute left-3 text-zinc-500"
              aria-hidden="true"
            />
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              aria-label="Filter by source"
              className="cursor-pointer appearance-none rounded-full border border-zinc-200 bg-white py-1.5 pr-7 pl-8 text-xs font-semibold text-zinc-700 outline-none transition-colors hover:border-zinc-300 focus:border-[#F29A4A] focus-visible:outline-none"
            >
              <option value="all">Filter: All</option>
              <option value="has_email">Has Email</option>
              {availableSources
                .filter((s) => s !== "all")
                .map((s) => (
                  <option key={s} value={s}>
                    Source: {s}
                  </option>
                ))}
            </select>
          </label>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 px-6 pb-4">
        {TABS.map((t) => {
          const active = view === t.view;
          return (
            <Link
              key={t.view}
              href={href(kind, t.view)}
              className={
                active
                  ? "rounded-full bg-[#07080f] px-4 py-1.5 text-xs font-semibold text-white transition-colors"
                  : "rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
              }
            >
              {t.label} ({tabCounts[t.view]})
            </Link>
          );
        })}
      </div>

      {/* Metadata Strip */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-zinc-100 bg-zinc-50/50 px-6 py-2.5 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} className="text-zinc-400" aria-hidden="true" />
          Last checked:{" "}
          <strong className="font-medium text-zinc-700">
            {lastCheckedAt ? new Date(lastCheckedAt).toLocaleString() : "Never"}
          </strong>
        </span>
        <span className="hidden text-zinc-300 sm:inline">|</span>
        <span className="inline-flex items-center gap-1.5">
          <BarChart2 size={13} className="text-[#F29A4A]" aria-hidden="true" />
          Scored today:{" "}
          <strong className="font-medium text-zinc-700">
            {scoredToday}/{cap} ({pct}%)
          </strong>
        </span>
        <span className="hidden text-zinc-300 sm:inline">|</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={13} className="text-zinc-400" aria-hidden="true" />
          {counts.unscored} waiting
        </span>
      </div>

      {/* Table */}
      {loading ? (
        <p className="px-6 py-10 text-center text-xs text-zinc-400">
          Loading {isFreelance ? "freelance projects" : "jobs"}…
        </p>
      ) : !hasError && visibleJobs.length === 0 ? (
        <p className="px-6 py-10 text-center text-xs text-zinc-400">
          {query || sourceFilter !== "all"
            ? "No items on this page match your filter."
            : view === "matched"
              ? isFreelance
                ? "No freelance matches yet. Click Run Scan, or check the All tab."
                : "No matches yet. Click Run Scan, or check the other tabs."
              : "Nothing here."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                <th className="py-3 pr-4 pl-6">{isFreelance ? "Project" : "Role"}</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">{isFreelance ? "Client" : "Company"}</th>
                <th className="px-4 py-3">{isFreelance ? "Budget / Bids" : "Location"}</th>
                <th className="px-4 py-3">Posted</th>
                <th className="py-3 pr-6 pl-4 text-center">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {visibleJobs.map((j) => (
                <tr
                  key={j.id}
                  className={
                    j.status === "applied"
                      ? "bg-zinc-50/50 opacity-60 transition-colors"
                      : "transition-colors hover:bg-orange-50/35"
                  }
                >
                  <td className="max-w-[420px] py-3.5 pr-4 pl-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={j.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={j.score_reason ?? j.title}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#07080f] transition-colors hover:text-[#F29A4A]"
                      >
                        <span className="line-clamp-1">{j.title}</span>
                        <ExternalLink size={12} className="shrink-0 opacity-45" />
                      </a>
                      <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                        {j.source}
                      </span>
                      {j.contact_email && (
                        <span
                          className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-[#d97724]"
                          title={`Direct email: ${j.contact_email}`}
                        >
                          <Mail size={10} aria-hidden="true" />
                          Email
                        </span>
                      )}
                    </div>
                    {j.score_reason && (
                      <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                        {j.score_reason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {j.score === null ? (
                      <span className="text-xs text-zinc-400">—</span>
                    ) : (
                      <span
                        className={`inline-flex min-w-[36px] items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ${scoreBadgeStyle(j.score)}`}
                      >
                        {j.score}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-zinc-700">{j.company ?? "—"}</td>
                  <td className="max-w-[220px] px-4 py-3.5 text-xs">
                    {isFreelance ? (
                      j.budget ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                          {j.budget}
                        </span>
                      ) : (
                        <span className="text-zinc-500">Contract</span>
                      )
                    ) : (
                      <span className="block truncate text-zinc-500" title={j.location ?? ""}>
                        {j.location || "Worldwide"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs whitespace-nowrap text-zinc-500">
                    {new Date(j.posted_at ?? j.discovered_at).toLocaleDateString("en-GB")}
                  </td>
                  <td className="py-3.5 pr-6 pl-4 text-center">
                    <AppliedToggle
                      id={j.id}
                      applied={j.status === "applied"}
                      title={j.title}
                      onToggle={onToggleApplied}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {filteredTotal > 0 && (
        <nav
          className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 px-6 py-4"
          aria-label="Pagination"
        >
          <span className="text-xs text-zinc-500">
            Showing {from}–{to} of {filteredTotal}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {current > 1 && (
              <Link
                href={href(kind, view, current - 1)}
                className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                ← Prev
              </Link>
            )}
            {pageWindow(current, pages).map((n, i, arr) => (
              <span key={n} className="inline-flex items-center gap-1.5">
                {i > 0 && n - arr[i - 1] > 1 && (
                  <span className="px-1 text-xs text-zinc-400">…</span>
                )}
                <Link
                  href={href(kind, view, n)}
                  aria-current={n === current ? "page" : undefined}
                  className={
                    n === current
                      ? "rounded-full bg-[#07080f] px-3 py-1 text-xs font-semibold text-white"
                      : "rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                  }
                >
                  {n}
                </Link>
              </span>
            ))}
            {current < pages && (
              <Link
                href={href(kind, view, current + 1)}
                className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                Next →
              </Link>
            )}
          </div>
        </nav>
      )}
    </section>
  );
}
