import { Check, FastForward, Star } from "lucide-react";
import type { JobCounts } from "@/lib/monitor/types";

type Props = {
  counts: JobCounts;
};

export function PipelineCard({ counts }: Props) {
  return (
    <section
      className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Job Counts"
    >
      {/* Matched Jobs (accent orange bottom border) */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 border-b-[3px] border-b-[#F29A4A] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#07080f] text-white">
          <Check size={18} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.matched}
          </p>
          <p className="text-xs font-medium text-zinc-500">Matched Jobs</p>
        </div>
      </div>

      {/* Skipped Jobs */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-zinc-700">
          <FastForward size={17} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.skipped}
          </p>
          <p className="text-xs font-medium text-zinc-500">Skipped Jobs</p>
        </div>
      </div>

      {/* Waiting to Score */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#07080f] text-white">
          <Star size={17} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.unscored}
          </p>
          <p className="text-xs font-medium text-zinc-500">Waiting to Score</p>
        </div>
      </div>

      {/* Applied Jobs */}
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Check size={18} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.applied}
          </p>
          <p className="text-xs font-medium text-zinc-500">Applied Jobs</p>
        </div>
      </div>
    </section>
  );
}
