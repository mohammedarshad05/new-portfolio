"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Project } from "@/lib/data/projects";
import { useInViewFade } from "@/lib/hooks/useInViewFade";

const EASE = [0.16, 1, 0.3, 1] as const;

type Props = {
  project?: Project;
  riseDelay: number;
  separateDelay: number;
  extra?: boolean;
  className?: string;
};

export function ProjectCard({
  project,
  riseDelay,
  separateDelay,
  extra = false,
  className,
}: Props) {
  const { ref, visible } = useInViewFade<HTMLDivElement>();

  return (
    <motion.div
      ref={ref}
      className={`group relative mr-[14px] mb-[14px] cursor-pointer will-change-[opacity,transform] ${className ?? ""}`}
      initial={{ y: 60, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: riseDelay }}
    >
      <motion.div
        className="absolute inset-0 -z-[1] rounded-[20px] border border-[rgba(7,8,15,0.1)] bg-[var(--card-orange)]"
        initial={{ x: 0, y: 0 }}
        animate={visible ? { x: 14, y: 14 } : { x: 0, y: 0 }}
        transition={{ duration: 0.5, ease: EASE, delay: separateDelay }}
      />

      {extra || !project ? (
        <div className="relative flex h-full min-h-full flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white p-[24px]">
          <span className="group/btn relative z-0 inline-block cursor-pointer">
            <span className="absolute inset-0 -z-[1] translate-x-[8px] translate-y-[8px] rounded-[6px] bg-[rgba(7,8,15,0.08)] transition-[background] duration-200 group-hover/btn:bg-[#07080f]" />
            <Link
              href="/projects"
              className="inline-flex w-fit cursor-pointer items-center justify-center gap-[8px] rounded-[6px] border-2 border-dashed border-[#07080f] bg-[var(--card-orange)] px-[24px] py-[12px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] text-white no-underline"
            >
              See all projects
            </Link>
          </span>
        </div>
      ) : (
        <div className="relative flex h-full flex-col justify-between rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white p-[24px]">
          <div className="flex flex-col">
            <h3 className="text-[1.1rem] font-bold text-[#07080f]">{project.title}</h3>
            <p className="mt-[8px] text-[0.85rem] leading-[1.6] text-[var(--text-muted)]">
              {project.description}
            </p>
          </div>

          <div className="flex flex-col">
            <div className="relative mt-[16px] aspect-video overflow-hidden rounded-[12px] bg-[var(--bg-2)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              {project.gif && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.gif}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
                />
              )}
            </div>

            <div className="mt-[16px] flex flex-wrap gap-[6px]">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-[4px] border border-[rgba(7,8,15,0.15)] px-[9px] py-[3px] text-[0.68rem] text-[#07080f]"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-[16px] flex items-center gap-[18px]">
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-[5px] text-[0.8rem] font-semibold text-[var(--card-orange)] no-underline transition-colors duration-200 hover:text-[#07080f]"
              >
                Site
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[5px] text-[0.8rem] font-semibold text-[var(--text-muted)] no-underline transition-colors duration-200 hover:text-[#07080f]"
                >
                  GitHub
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
