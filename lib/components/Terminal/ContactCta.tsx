"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { social } from "@/lib/data/projects";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const EASE = [0.16, 1, 0.3, 1] as const;

export function ContactCta() {
  const { ref, visible } = useInViewFade<HTMLDivElement>();

  return (
    <motion.div
      ref={ref}
      className="mt-[64px] flex flex-col gap-[32px] rounded-[20px] border-2 border-dashed border-[var(--card-orange)] bg-[#07080f] px-[20px] py-[32px] text-white min-[481px]:p-[40px] min-[901px]:flex-row min-[901px]:items-center min-[901px]:justify-between"
      initial={{ y: 60, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <div>
        <span className="inline-flex items-center gap-[8px] text-[0.8rem] font-semibold text-white/70">
          <span className="relative flex h-[8px] w-[8px]">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#28c840] opacity-75" />
            <span className="relative inline-flex h-[8px] w-[8px] rounded-full bg-[#28c840]" />
          </span>
          Available for new projects
        </span>
        <h3 className="mt-[12px] text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold tracking-[-0.02em]">
          Got a project in mind?
        </h3>
        <p className="mt-[8px] text-[1rem] leading-[1.7] text-white/70">
          Tell me what you&apos;re building and let&apos;s make it happen.
        </p>
      </div>

      <div className="flex flex-col items-start gap-[20px] min-[901px]:items-end">
        <span className="group relative z-0 inline-block">
          <span className="absolute inset-0 -z-[1] translate-x-[8px] translate-y-[8px] rounded-[6px] bg-white/15 transition-[background] duration-200 group-hover:bg-white" />
          <Link
            href="/contact"
            className="inline-flex items-center rounded-[6px] border-2 border-dashed border-white bg-[var(--card-orange)] px-[24px] py-[12px] text-[0.85rem] font-extrabold tracking-[0.01em] text-white no-underline"
          >
            Reach out
          </Link>
        </span>
        <a
          href={`mailto:${social.email}`}
          className="mono text-[0.85rem] text-white/70 underline underline-offset-4 transition-colors duration-200 hover:text-[var(--card-orange)]"
        >
          {social.email}
        </a>
      </div>
    </motion.div>
  );
}
