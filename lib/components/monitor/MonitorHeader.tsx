"use client";

import Link from "next/link";
import { Briefcase, LogOut, Play, Zap } from "lucide-react";
import type { HuntKind, KindSummary } from "@/lib/monitor/types";

type Props = {
  kind: HuntKind;
  kindSummary?: KindSummary;
  onRun: () => void;
  onLogout: () => void;
  running: boolean;
  loggingOut: boolean;
  lastCheckedAt: string | null;
};

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Not scanned yet";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 60_000) return "Just now";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function MonitorHeader({
  kind,
  kindSummary,
  onRun,
  onLogout,
  running,
  loggingOut,
  lastCheckedAt,
}: Props) {
  const jobCount = kindSummary?.jobMatched ?? 0;
  const freelanceCount = kindSummary?.freelanceMatched ?? 0;

  return (
    <header className="mb-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            <span>
              Active · Last scan:{" "}
              <strong className="font-semibold text-zinc-800">
                {formatRelativeTime(lastCheckedAt)}
              </strong>
            </span>
          </span>

          <h1 className="mt-3 font-[var(--font-display)] text-[clamp(2.1rem,4.5vw,3rem)] leading-none font-extrabold tracking-tight text-[#07080f]">
            Monitor<span className="text-[#F29A4A]">.</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Your personal job &amp; freelance hunting bot, always on the lookout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRun}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-full bg-[#F29A4A] px-5 py-2.5 font-[var(--font-display)] text-sm font-bold text-[#07080f] shadow-[0_4px_14px_rgba(242,154,74,0.35)] transition-all hover:-translate-y-0.5 hover:bg-[#eb8d36] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            <span>{running ? "Scanning…" : "Run Scan"}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-2.5 font-[var(--font-display)] text-sm font-semibold text-[#07080f] shadow-2xs transition-all hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>{loggingOut ? "Logging out…" : "Log Out"}</span>
          </button>
        </div>
      </div>

      {/* 2-Tab Mode Switcher: Job Hunt vs Freelance Hunt */}
      <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-[0_2px_8px_rgba(7,8,15,0.03)]">
        <Link
          href="/monitor?kind=job"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
            kind === "job"
              ? "bg-[#07080f] text-white shadow-xs"
              : "text-zinc-600 hover:bg-zinc-50 hover:text-[#07080f]"
          }`}
        >
          <Briefcase size={15} aria-hidden="true" />
          <span>Job Hunt</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              kind === "job"
                ? "bg-[#F29A4A] text-[#07080f]"
                : "bg-zinc-100 text-zinc-600"
            }`}
          >
            {jobCount}
          </span>
        </Link>

        <Link
          href="/monitor?kind=freelance"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
            kind === "freelance"
              ? "bg-[#07080f] text-white shadow-xs"
              : "text-zinc-600 hover:bg-zinc-50 hover:text-[#07080f]"
          }`}
        >
          <Zap size={15} aria-hidden="true" />
          <span>Freelance Hunt</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              kind === "freelance"
                ? "bg-[#F29A4A] text-[#07080f]"
                : "bg-zinc-100 text-zinc-600"
            }`}
          >
            {freelanceCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
