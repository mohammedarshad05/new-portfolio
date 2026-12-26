"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { social } from "@/lib/data/projects";
import { SocialLinks } from "@/lib/components/SocialLinks";

type Props = {
  visible?: boolean;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const STAGGER = 0.12;

const BADGE_CLASS =
  "mb-[24px] w-fit -rotate-6 items-center gap-[8px] rounded-[8px] border-2 border-dashed border-[var(--card-orange)] bg-[#07080f] px-[14px] py-[6px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white";

function riseProps(visible: boolean, step: number, duration = 0.7, tilt = false) {
  return {
    initial: tilt ? { y: "100%", rotate: 10 } : { y: "100%" },
    animate: tilt
      ? { y: visible ? "0%" : "100%", rotate: visible ? 0 : 10 }
      : { y: visible ? "0%" : "100%" },
    transition: { duration, ease: EASE, delay: step * STAGGER },
    style: tilt ? { transformOrigin: "bottom left" } : undefined,
  };
}

export function HeroIntro({ visible = false }: Props) {
  return (
    <div className="w-full max-w-[760px]">
      <div className={`${BADGE_CLASS} block min-[350px]:hidden`}>
        <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-[var(--card-orange)]" />
        Full Stack Dev
      </div>
      <div className={`${BADGE_CLASS} hidden min-[350px]:block`}>
        <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-[var(--card-orange)]" />
        Software Developer
      </div>

      <h1 className="mb-[20px] text-[22px] leading-[1.05] font-extrabold tracking-[-0.02em] text-[#07080f] min-[481px]:text-[clamp(1.8rem,4vw,4.5rem)] [&_.accent-dot]:text-[#07080f]">
        <span className="mb-[8px] block text-[1.1rem] font-normal text-[#475569]">
          Hello, I&apos;m
        </span>
        <span className="block overflow-hidden">
          <motion.span className="block" {...riseProps(visible, 0, 0.7, true)}>
            Mohammed
          </motion.span>
        </span>
        <span className="block overflow-hidden">
          <motion.span className="block" {...riseProps(visible, 1, 0.7, true)}>
            Arshad<span className="accent-dot">.</span>
          </motion.span>
        </span>
      </h1>

      <motion.p
        className="mb-[36px] text-[16px] leading-[1.7] text-[#475569] min-[481px]:text-[1.1rem]"
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 2 * STAGGER }}
      >
        Frontend-focused full stack developer specializing in building modern, responsive, and
        user-friendly web applications.
      </motion.p>

      <div className="flex flex-wrap items-center justify-start gap-[24px]">
        <span className="mr-[-8px] mb-[-8px] inline-block overflow-hidden rounded-[6px] pr-[8px] pb-[8px]">
          <motion.span
            className="group relative inline-block cursor-pointer"
            {...riseProps(visible, 3, 0.4)}
          >
            <span className="absolute inset-0 -z-[1] translate-x-[8px] translate-y-[8px] rounded-[6px] bg-[rgba(7,8,15,0.08)] transition-[background] duration-200 group-hover:bg-[#07080f]" />
            {social.resume ? (
              <a
                href={social.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex cursor-pointer items-center gap-[8px] rounded-[6px] border-2 border-dashed border-[#07080f] bg-[var(--card-orange)] px-[28px] py-[12px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white no-underline"
              >
                Resume
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex cursor-pointer items-center gap-[8px] rounded-[6px] border-2 border-dashed border-[#07080f] bg-[var(--card-orange)] px-[28px] py-[12px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white no-underline"
              >
                Get in touch
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            )}
          </motion.span>
        </span>

        <SocialLinks
          className="flex gap-[20px] [&_a]:text-[var(--card-orange)] [&_a]:transition-[color,transform] [&_a]:duration-200 [&_a:hover]:-translate-y-[2px] [&_a:hover]:text-[color-mix(in_srgb,var(--card-orange)_70%,black)]"
          animate
          visible={visible}
          baseStep={3}
          stagger={STAGGER}
          duration={0.4}
        />
      </div>
    </div>
  );
}
