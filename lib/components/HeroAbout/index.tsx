"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ThreeHangingTag } from "@/lib/components/HangingTag";
import { HeroIntro } from "@/lib/components/Hero/HeroIntro";
import { StackPanel } from "@/lib/components/StackPanel";
import { useInViewFade } from "@/lib/hooks/useInViewFade";
import { useIntroComplete } from "@/lib/context/IntroCompleteContext";

const TECHS = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js 16", icon: "N" },
  { name: "TypeScript", icon: "TS" },
  { name: "Tailwind CSS", icon: "~" },
  { name: "PHP 8", icon: "🐘" },
  { name: "Symfony 8", icon: "S" },
  { name: "PostgreSQL", icon: "🗄️" },
  { name: "Doctrine DBAL", icon: "⚙️" },
  { name: "WordPress", icon: "W" },
  { name: "ACF Pro", icon: "🧩" },
  { name: "GSAP & Motion", icon: "✨" },
  { name: "Supabase", icon: "⚡" },
];

const CHIP_STAGGER = 0.06;

export function HeroAbout() {
  const introComplete = useIntroComplete();
  const [heroVisible, setHeroVisible] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const aboutVideoRef = useRef<HTMLVideoElement>(null);
  const { ref: aboutRef, visible: aboutVisible } = useInViewFade<HTMLDivElement>();

  useEffect(() => {
    if (!introComplete) return;
    const timeout = setTimeout(() => setHeroVisible(true), 100);
    return () => clearTimeout(timeout);
  }, [introComplete]);

  const startAboutVideo = () => {
    if (aboutVideoRef.current) {
      aboutVideoRef.current.currentTime = 0;
      aboutVideoRef.current.play().catch(() => {});
      setIsVideoPlaying(true);
    }
  };

  const stopAboutVideo = () => {
    if (aboutVideoRef.current) {
      aboutVideoRef.current.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleAboutClick = () => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
      if (!isVideoPlaying) startAboutVideo();
      return;
    }
    if (isVideoPlaying) stopAboutVideo();
    else startAboutVideo();
  };

  return (
    <>
      <StackPanel
        id="home"
        className="flex items-center justify-center px-[16px] pt-[90px] pb-[60px] [--panel-bg:var(--card-orange)] min-[481px]:px-[24px] min-[901px]:py-[100px]"
      >
        <div className="relative grid w-full max-w-[1440px] grid-cols-1 items-start gap-[40px] overflow-hidden rounded-[24px] bg-white px-[16px] py-[32px] before:pointer-events-none before:absolute before:inset-0 before:z-0 before:bg-[linear-gradient(rgba(7,8,15,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(7,8,15,0.05)_1px,transparent_1px)] before:bg-[length:32px_32px] before:content-[''] min-[650px]:grid-cols-2 min-[650px]:gap-[80px] min-[650px]:p-[48px]">
          <div className="relative z-[1]">
            <HeroIntro visible={heroVisible} />
          </div>
          <div className="relative z-[1] flex w-full justify-center">
            <motion.div
              className="relative mr-[14px] mb-[14px] w-[calc(100%-14px)] max-w-[320px]"
              initial={{ rotate: 0 }}
              animate={{ rotate: heroVisible ? -2 : 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              <motion.div
                className="absolute inset-0 z-0 rounded-[20px] border border-[rgba(7,8,15,0.1)] bg-[var(--card-orange)]"
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={
                  heroVisible ? { x: 14, y: 14, rotate: 3 } : { x: 0, y: 0, rotate: 0 }
                }
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              />
              <Image
                src="/me2.webp"
                alt="Mohammed Arshad"
                width={630}
                height={848}
                className="relative z-[1] block h-auto w-full rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white object-cover"
                priority
              />
            </motion.div>
          </div>
        </div>
      </StackPanel>

      <StackPanel>
        <div className="mx-auto max-w-[1440px] px-[16px] pt-[50px] min-[481px]:px-[24px] min-[1281px]:pt-[100px]">
          <ThreeHangingTag label="About me" />
          <h2 className="mt-[12px] text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.02em] text-[var(--text)]">
            Meet Arshad<span className="accent-dot">.</span>
          </h2>
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-start gap-[80px] px-[16px] pt-[48px] pb-[100px] min-[481px]:px-[24px] min-[901px]:flex-row min-[1200px]:items-stretch">
          <motion.div
            className="group relative mx-auto mt-[40px] w-full max-w-[300px] shrink-0 cursor-pointer self-center min-[901px]:m-0 min-[1200px]:self-start min-[1281px]:max-w-[360px]"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: false, amount: 0.3 }}
            onMouseEnter={startAboutVideo}
            onMouseLeave={stopAboutVideo}
            onClick={handleAboutClick}
          >
            <svg
              className="pointer-events-none absolute -top-[40px] -right-[32px] z-[5] h-[52px] w-[100px] overflow-visible text-[var(--card-orange)] min-[481px]:-right-[52px]"
              viewBox="0 0 100 52"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M 92 25 C 74 3, 44 8, 22 34"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                variants={{
                  hidden: { pathLength: 0, opacity: 0, transition: { duration: 0 } },
                  shown: {
                    pathLength: 1,
                    opacity: 1,
                    transition: {
                      pathLength: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.9 },
                      opacity: { duration: 0.1, delay: 0.9 },
                    },
                  },
                }}
              />
              <motion.path
                d="M 22 34 Q 21 26 24 19 M 22 34 Q 30 33 36 31"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                variants={{
                  hidden: { pathLength: 0, opacity: 0, transition: { duration: 0 } },
                  shown: {
                    pathLength: 1,
                    opacity: 1,
                    transition: {
                      pathLength: { duration: 0.22, ease: "easeOut", delay: 1.32 },
                      opacity: { duration: 0.08, delay: 1.32 },
                    },
                  },
                }}
              />
            </svg>

            <div className="relative aspect-[6/7] w-full overflow-hidden">
              <motion.span
                className="absolute inset-0 z-0 bg-[var(--card-orange)]"
                variants={{
                  hidden: { x: "-100%", transition: { duration: 0 } },
                  shown: {
                    x: 0,
                    transition: { duration: 1, ease: [0.65, 0, 0.35, 1], delay: 0.03 },
                  },
                }}
              />
              <div className="relative z-[1] h-full w-full">
                <Image
                  src="/avat-cutout.webp"
                  alt="Mohammed Arshad"
                  width={448}
                  height={594}
                  className="h-full w-full object-cover object-top grayscale brightness-[0.76] contrast-[1.12]"
                />
                <video
                  ref={aboutVideoRef}
                  src="/myvid.mp4"
                  className={`pointer-events-none absolute inset-0 z-[2] h-full w-full object-cover object-center transition-opacity duration-300 ${
                    isVideoPlaying ? "opacity-100" : "opacity-0"
                  }`}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              </div>

              <motion.div
                className="absolute top-[12px] right-[12px] z-[4]"
                variants={{
                  hidden: { opacity: 0, scale: 0.85, y: -4, transition: { duration: 0 } },
                  shown: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1], delay: 1.45 },
                  },
                }}
              >
                <button
                  type="button"
                  className={`inline-flex items-center gap-[7px] rounded-full border border-[rgba(255,255,255,0.75)] bg-[rgba(255,255,255,0.88)] px-[13px] py-[6px] font-[var(--font-display)] text-[0.72rem] font-bold tracking-[-0.01em] whitespace-nowrap text-[#07080f] shadow-[0_4px_16px_rgba(7,8,15,0.12)] backdrop-blur-[8px] transition-[transform,opacity,background] duration-200 group-hover:bg-[rgba(255,255,255,0.96)] ${
                    isVideoPlaying ? "pointer-events-none scale-95 opacity-0" : ""
                  }`}
                  aria-label="Watch my video"
                >
                  <span>Watch my video</span>
                  <svg
                    width="8"
                    height="9"
                    viewBox="0 0 8 10"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <polygon points="0,0.5 8,5 0,9.5" />
                  </svg>
                </button>
              </motion.div>
            </div>
          </motion.div>

          <div className="flex min-w-[200px] flex-1 flex-col items-center gap-[40px] min-[1200px]:flex-row">
            <div
              id="about"
              ref={aboutRef}
              className={`self-stretch text-left transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                aboutVisible ? "translate-y-0 opacity-100" : "translate-y-[40px] opacity-0"
              }`}
            >
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.02em] text-[var(--text)]">
                About me<span className="accent-dot">.</span>
              </h2>
              <p className="mt-[20px] text-[1rem] leading-[1.8] text-[var(--text-muted)] min-[901px]:text-[1.125rem]">
                I&apos;m a Full Stack Developer specializing in building modern, responsive, and
                user-friendly web applications. I primarily work with React.js, Next.js, TypeScript,
                and JavaScript, alongside extensive experience architecting custom CMS-driven
                platforms using PHP, WordPress, and Advanced Custom Fields (ACF Pro).
              </p>
              <p className="mt-[16px] text-[1rem] leading-[1.8] text-[var(--text-muted)] min-[901px]:text-[1.125rem]">
                I bridge the gap between intuitive frontend user experiences and flexible, scalable
                backend content systems. With backend experience spanning PHP, Symfony, REST APIs,
                and databases, I focus on modular component architectures, writing clean and
                maintainable code without bloated page builders, and turning designs into
                high-performance digital experiences.
              </p>
              <Link
                href="/contact"
                className="mt-[24px] inline-flex items-center gap-[6px] text-[0.875rem] font-semibold text-[var(--card-orange)] underline transition-[gap] duration-200 hover:gap-[10px]"
              >
                Reach out
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>

            <div className="max-w-[420px] min-[1200px]:self-end">
              <motion.div
                className="relative mr-[14px] mb-[14px]"
                initial={{ rotate: 0 }}
                animate={{ rotate: aboutVisible ? -2 : 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 1.2 }}
              >
                <motion.div
                  className="absolute inset-0 -z-[1] translate-x-[14px] translate-y-[14px] rounded-[20px] border border-[rgba(7,8,15,0.1)] bg-[var(--card-orange)]"
                  initial={{ x: 0, y: 0, rotate: 0 }}
                  animate={
                    aboutVisible ? { x: 14, y: 14, rotate: 3 } : { x: 0, y: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 1.2 }}
                />
                <div className="relative rounded-[20px] border-2 border-dashed border-[rgba(7,8,15,0.35)] bg-white px-[14px] pt-[32px] pb-[24px]">
                  <span className="absolute -top-[14px] right-[18px] rotate-6 rounded-[8px] border-2 border-dashed border-[var(--card-orange)] bg-[#07080f] px-[14px] py-[6px] font-[var(--font-display)] text-[0.85rem] font-extrabold tracking-[0.01em] whitespace-nowrap text-white">
                    My stack
                  </span>
                  <div className="flex flex-wrap gap-[10px]">
                    {TECHS.map((tech, i) => (
                      <span key={tech.name} className="inline-block overflow-hidden rounded-full">
                        <motion.div
                          className="flex cursor-default items-center gap-[8px] rounded-full border-[1.5px] border-dashed border-[rgba(7,8,15,0.35)] bg-white px-[14px] py-[8px] text-[0.85rem] font-medium text-[#07080f] will-change-transform"
                          initial={{ y: "100%" }}
                          animate={{ y: aboutVisible ? 0 : "100%" }}
                          whileHover={{ y: -2 }}
                          transition={{
                            delay: i * CHIP_STAGGER,
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            mass: 0.6,
                          }}
                        >
                          <span className="font-[var(--font-mono)] text-[0.75rem] font-bold text-[#07080f]">
                            {tech.icon}
                          </span>
                          {tech.name}
                        </motion.div>
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </StackPanel>
    </>
  );
}
