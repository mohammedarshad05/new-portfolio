"use client";

import { useState } from "react";
import { BarChart3, PieChart } from "lucide-react";
import type { JobAnalytics, JobCounts } from "@/lib/monitor/types";

type Props = {
  counts: JobCounts;
  analytics?: JobAnalytics;
  scoredToday: number;
  scoreCap: number | null;
};

const BUCKET_META = [
  { key: "high" as const, label: "80–100 Top Fit", color: "#22c55e" },
  { key: "mid" as const, label: "60–79 Match", color: "#3b82f6" },
  { key: "low" as const, label: "< 60 Skipped", color: "#d4d4d8" },
  { key: "unscored" as const, label: "Unscored", color: "#F29A4A" },
];

export function StatsGraphs({ counts, analytics }: Props) {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const daily = analytics?.dailyTrend ?? [];
  const buckets = analytics?.scoreBuckets ?? {
    high: 0,
    mid: 0,
    low: counts.skipped,
    unscored: counts.unscored,
  };
  const sources = analytics?.topSources ?? [];

  const maxDiscovered = Math.max(1, ...daily.map((d) => d.discovered));
  const totalBucket = Math.max(
    1,
    buckets.high + buckets.mid + buckets.low + buckets.unscored,
  );
  const totalScored = buckets.high + buckets.mid + buckets.low;
  const matchRate =
    totalScored > 0 ? Math.round(((buckets.high + buckets.mid) / totalScored) * 100) : 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const segments = BUCKET_META.reduce<
    { key: string; label: string; color: string; value: number; len: number; offset: number }[]
  >((acc, item) => {
    const val = buckets[item.key];
    const len = (val / totalBucket) * circumference;
    const prevUsed = acc.reduce((sum, s) => sum + s.len, 0);
    acc.push({
      key: item.key,
      label: item.label,
      color: item.color,
      value: val,
      len,
      offset: prevUsed,
    });
    return acc;
  }, []);

  const maxSource = Math.max(1, ...sources.map((s) => s.count));

  return (
    <section
      className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12"
      aria-label="Job Discovery Analytics"
    >
      {/* Left Card: 7-Day Activity Bar Chart */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(7,8,15,0.03)] lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-[#F29A4A]" aria-hidden="true" />
            <h2 className="font-[var(--font-display)] text-sm font-bold text-[#07080f]">
              7-Day Discovery Activity
            </h2>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-zinc-200" />
              Discovered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F29A4A]" />
              Matched (60+)
            </span>
          </div>
        </div>

        {daily.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-xs text-zinc-400">
            <BarChart3 size={16} className="mr-2" />
            Run a scan to populate activity graph
          </div>
        ) : (
          <div className="relative">
            <svg
              viewBox="0 0 490 155"
              className="h-44 w-full overflow-visible"
              role="img"
              aria-label="7-day job discovery and match bar chart"
            >
              {/* Horizontal subtle guide lines */}
              {[20, 55, 90, 125].map((y) => (
                <line
                  key={y}
                  x1="8"
                  y1={y}
                  x2="482"
                  y2={y}
                  stroke="#f4f4f5"
                  strokeWidth="1"
                />
              ))}

              {daily.map((d, i) => {
                const slotW = 68;
                const baseX = 16 + i * slotW;
                const barW = 18;
                const chartH = 105;
                const bottomY = 125;

                const discH =
                  d.discovered > 0
                    ? Math.max(6, Math.round((d.discovered / maxDiscovered) * chartH))
                    : 2;
                const matchH =
                  d.matched > 0
                    ? Math.max(6, Math.round((d.matched / maxDiscovered) * chartH))
                    : 2;

                const isHovered = hoveredDay === i;

                return (
                  <g
                    key={d.label}
                    onMouseEnter={() => setHoveredDay(i)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={baseX - 6}
                      y={12}
                      width={58}
                      height={138}
                      rx={8}
                      fill={isHovered ? "#fafafa" : "transparent"}
                    />

                    {/* Discovered Bar */}
                    <rect
                      x={baseX}
                      y={bottomY - discH}
                      width={barW}
                      height={discH}
                      rx={5}
                      fill={d.discovered > 0 ? "#e4e4e7" : "#f4f4f5"}
                      className="transition-all duration-300"
                    />

                    {/* Matched Bar */}
                    <rect
                      x={baseX + barW + 4}
                      y={bottomY - matchH}
                      width={barW}
                      height={matchH}
                      rx={5}
                      fill={d.matched > 0 ? "#F29A4A" : "#fde8d4"}
                      className="transition-all duration-300"
                    />

                    {/* Value label on hover or non-zero today */}
                    {(isHovered || (i === daily.length - 1 && d.discovered > 0)) && (
                      <text
                        x={baseX + barW + 2}
                        y={Math.max(14, bottomY - Math.max(discH, matchH) - 6)}
                        textAnchor="middle"
                        fill="#07080f"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {d.discovered} / {d.matched}★
                      </text>
                    )}

                    {/* Date Label */}
                    <text
                      x={baseX + barW + 2}
                      y={144}
                      textAnchor="middle"
                      fill={isHovered ? "#07080f" : "#71717a"}
                      fontSize="10"
                      fontWeight={isHovered ? "700" : "500"}
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Right Card: Match Quality Ring + Top Sources */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(7,8,15,0.03)] lg:col-span-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-[#F29A4A]" aria-hidden="true" />
            <h2 className="font-[var(--font-display)] text-sm font-bold text-[#07080f]">
              Score Breakdown &amp; Sources
            </h2>
          </div>
          <PieChart size={15} className="text-zinc-400" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
          {/* SVG Donut */}
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="12"
                />
                {segments.map(
                  (seg) =>
                    seg.value > 0 && (
                      <circle
                        key={seg.key}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="12"
                        strokeDasharray={`${seg.len} ${circumference}`}
                        strokeDashoffset={-seg.offset}
                        strokeLinecap="butt"
                      />
                    ),
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-[var(--font-display)] text-base font-extrabold text-[#07080f]">
                  {matchRate}%
                </span>
                <span className="text-[9px] font-medium text-zinc-400 uppercase">
                  Match Rate
                </span>
              </div>
            </div>

            <ul className="space-y-1.5 text-[11px] text-zinc-600">
              {segments.map((seg) => (
                <li key={seg.key} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span>{seg.label}</span>
                  </span>
                  <span className="font-mono font-semibold text-[#07080f]">{seg.value}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Sources Bars */}
          <div className="space-y-2 border-t border-zinc-100 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Top Sources
            </p>
            {sources.length === 0 ? (
              <p className="text-xs text-zinc-400">No source data yet</p>
            ) : (
              sources.map((s) => (
                <div key={s.source} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-zinc-700 capitalize">{s.source}</span>
                    <span className="font-mono text-zinc-500">{s.count}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-[#F29A4A] transition-all duration-300"
                      style={{ width: `${Math.round((s.count / maxSource) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
