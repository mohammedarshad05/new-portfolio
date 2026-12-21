"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ErrorBanners } from "@/lib/components/monitor/ErrorBanners";
import { JobsTable } from "@/lib/components/monitor/JobsTable";
import { MonitorHeader } from "@/lib/components/monitor/MonitorHeader";
import { PipelineCard } from "@/lib/components/monitor/PipelineCard";
import { StatsGraphs } from "@/lib/components/monitor/StatsGraphs";
import type { HuntKind, JobsData, View } from "@/lib/monitor/types";

const PAGE_SIZE = 25;

const INITIAL_DATA: JobsData = {
  error: null,
  jobs: [],
  filteredTotal: 0,
  lastRun: null,
  counts: { matched: 0, skipped: 0, unscored: 0, applied: 0, total: 0 },
  kindSummary: { jobMatched: 0, freelanceMatched: 0 },
  scoredToday: 0,
  scoreCap: 20,
};

const LOCAL_FUNCTIONS_HINT =
  "Cloudflare Functions (/api/monitor/*) aren't active in 'next dev'. Run 'npm run dev:cf' to test locally with live Supabase data, or deploy to mdarshad.pages.dev.";

function MonitorDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const kind: HuntKind =
    searchParams.get("kind") === "freelance" ? "freelance" : "job";
  const rawView = searchParams.get("view");
  const view: View =
    rawView === "skipped" || rawView === "applied" || rawView === "all"
      ? rawView
      : "matched";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [data, setData] = useState<JobsData>(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshJobs = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      try {
        const res = await fetch(
          `/api/monitor/jobs?kind=${kind}&view=${encodeURIComponent(view)}&page=${page}`,
          { cache: "no-store" },
        );
        if (res.status === 401) {
          router.replace("/monitor/login");
          return;
        }
        if (res.status === 404) {
          setData((prev) => ({ ...prev, error: LOCAL_FUNCTIONS_HINT }));
          return;
        }
        const payload = (await res.json()) as JobsData;
        setData(payload);
      } catch {
        setData((prev) => ({ ...prev, error: LOCAL_FUNCTIONS_HINT }));
      } finally {
        setLoading(false);
      }
    },
    [kind, view, page, router],
  );

  useEffect(() => {
    let cancelled = false;
    fetch(
      `/api/monitor/jobs?kind=${kind}&view=${encodeURIComponent(view)}&page=${page}`,
      { cache: "no-store" },
    )
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          router.replace("/monitor/login");
          return;
        }
        if (res.status === 404) {
          if (!cancelled) {
            setData((prev) => ({ ...prev, error: LOCAL_FUNCTIONS_HINT }));
            setLoading(false);
          }
          return;
        }
        const payload = (await res.json()) as JobsData;
        if (!cancelled) {
          setData(payload);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setData((prev) => ({ ...prev, error: LOCAL_FUNCTIONS_HINT }));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [kind, view, page, router]);

  const handleRun = async () => {
    setRunning(true);
    setActionError(null);
    try {
      const res = await fetch("/api/monitor/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      if (res.status === 401) {
        router.replace("/monitor/login");
        return;
      }
      if (res.status === 404) {
        setActionError(LOCAL_FUNCTIONS_HINT);
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setActionError(err.error ?? `Discovery failed (${res.status})`);
      }
      await refreshJobs(true);
    } catch {
      setActionError("Network error while running discovery.");
    } finally {
      setRunning(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/monitor/logout", { method: "POST" });
    } finally {
      router.replace("/monitor/login");
    }
  };

  const handleToggleApplied = async (id: string, applied: boolean) => {
    setActionError(null);
    const res = await fetch("/api/monitor/applied", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, applied }),
    });
    if (res.status === 401) {
      router.replace("/monitor/login");
      return;
    }
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setActionError(err.error ?? "Failed to update applied status.");
      return;
    }
    await refreshJobs();
  };

  return (
    <div className="w-full max-w-[1280px]">
      <MonitorHeader
        kind={kind}
        kindSummary={data.kindSummary}
        onRun={handleRun}
        onLogout={handleLogout}
        running={running}
        loggingOut={loggingOut}
        lastCheckedAt={data.lastRun?.started_at ?? null}
      />

      <ErrorBanners
        dbError={actionError ?? data.error}
        runErrors={data.lastRun?.errors ?? []}
      />

      <PipelineCard counts={data.counts} kind={kind} />

      <StatsGraphs
        counts={data.counts}
        analytics={data.analytics}
        scoredToday={data.scoredToday}
        scoreCap={data.scoreCap}
      />

      <JobsTable
        kind={kind}
        jobs={data.jobs}
        view={view}
        page={page}
        filteredTotal={data.filteredTotal}
        pageSize={PAGE_SIZE}
        counts={data.counts}
        hasError={Boolean(data.error)}
        lastCheckedAt={data.lastRun?.started_at ?? null}
        scoredToday={data.scoredToday}
        scoreCap={data.scoreCap}
        loading={loading}
        onToggleApplied={handleToggleApplied}
      />
    </div>
  );
}

export default function MonitorPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1280px] py-12 text-center text-xs text-zinc-400">
          Loading Monitor…
        </div>
      }
    >
      <MonitorDashboardContent />
    </Suspense>
  );
}
