"use client";

import { motion } from "framer-motion";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const EASE = [0.16, 1, 0.3, 1] as const;
const STEP_STAGGER = 0.12;

const STEPS = [
  {
    title: "Discover",
    text: "We talk through your goals, users and constraints so we're solving the right problem.",
  },
  {
    title: "Plan",
    text: "I map out the structure, stack and milestones, so you know what's coming and when.",
  },
  {
    title: "Build",
    text: "I ship in small, reviewable pieces with clean, typed code and regular check-ins.",
  },
  {
    title: "Launch",
    text: "We go live, then I measure performance and refine until it feels right.",
  },
];

export function ProcessSteps() {
  const { ref, visible } = useInViewFade<HTMLDivElement>();

  return (
    <div ref={ref} className="mt-[80px]">
      <h3 className="text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold tracking-[-0.02em] text-[var(--text)]">
        How I work<span className="accent-dot">.</span>
      </h3>
      <ol className="mt-[32px] grid list-none grid-cols-1 gap-[24px] min-[701px]:grid-cols-2 min-[701px]:gap-y-[40px] min-[1100px]:grid-cols-4">
        {STEPS.map((step, i) => (
          <motion.li
            key={step.title}
            className="relative rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white px-[20px] pt-[28px] pb-[24px]"
            initial={{ y: 40, opacity: 0 }}
            animate={visible ? { y: 0, opacity: 1 } : { y: 40, opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: i * STEP_STAGGER }}
          >
            <span className="mono absolute -top-[14px] left-[18px] -rotate-6 rounded-[8px] border-2 border-dashed border-[var(--card-orange)] bg-[#07080f] px-[12px] py-[4px] text-[0.8rem] font-medium text-white">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h4 className="w-fit border-b-2 border-[var(--card-orange)] pb-[8px] text-[1.1rem] font-bold text-[#07080f]">
              {step.title}
            </h4>
            <p className="mt-[12px] text-[0.85rem] leading-[1.6] text-[var(--text-muted)]">
              {step.text}
            </p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
