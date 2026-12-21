import { Check, FastForward, Star } from "lucide-react";
import type { HuntKind, JobCounts } from "@/lib/monitor/types";

type Props = {
  counts: JobCounts;
  kind: HuntKind;
};

export function PipelineCard({ counts, kind }: Props) {
  const noun = kind === "freelance" ? "Projects" : "Jobs";

  return (
    <section
      className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Pipeline Counts"
    >
      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 border-b-[3px] border-b-[#F29A4A] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#07080f] text-white">
          <Check size={18} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.matched}
          </p>
          <p className="text-xs font-medium text-zinc-500">Matched {noun}</p>
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-zinc-700">
          <FastForward size={17} fill="currentColor" aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.skipped}
          </p>
          <p className="text-xs font-medium text-zinc-500">Skipped {noun}</p>
        </div>
      </div>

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

      <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(7,8,15,0.03)] transition-transform hover:-translate-y-0.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Check size={18} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div>
          <p className="font-[var(--font-display)] text-2xl leading-tight font-extrabold text-[#07080f]">
            {counts.applied}
          </p>
          <p className="text-xs font-medium text-zinc-500">
            {kind === "freelance" ? "Bid / Applied" : "Applied Jobs"}
          </p>
        </div>
      </div>
    </section>
  );
}
