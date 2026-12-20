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
import styles from "./HeroAbout.module.css";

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
  const { ref: aboutRef, visible: aboutVisible } =
    useInViewFade<HTMLDivElement>();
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

  const handleAboutMouseEnter = () => {
    startAboutVideo();
  };

  const handleAboutMouseLeave = () => {
    stopAboutVideo();
  };

  const handleAboutClick = () => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
      if (!isVideoPlaying) startAboutVideo();
      return;
    }
    if (isVideoPlaying) {
      stopAboutVideo();
    } else {
      startAboutVideo();
    }
  };

  return (
    <>
      <StackPanel id="home" className={styles.heroWrap}>
        <div className={styles.heroRow}>
          <div className={styles.heroBlock}>
            <HeroIntro visible={heroVisible} />
          </div>
          <div className={styles.heroImageCol}>
            <motion.div
              className={styles.avatarFrame}
              initial={{ rotate: 0 }}
              animate={{ rotate: heroVisible ? -2 : 0 }}
              transition={{
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.2,
              }}
            >
              <motion.div
                className={styles.avatarFrameBacking}
                initial={{ x: 0, y: 0, rotate: 0 }}
                animate={
                  heroVisible
                    ? { x: 14, y: 14, rotate: 3 }
                    : { x: 0, y: 0, rotate: 0 }
                }
                transition={{
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.2,
                }}
              />
              <Image
                src="/me2.png"
                alt="Mohammed Arshad"
                width={630}
                height={848}
                className={styles.avatar}
                priority
              />
            </motion.div>
          </div>
        </div>
      </StackPanel>

      <StackPanel>
        <div className={styles.aboutHeader}>
          <ThreeHangingTag label="About me" />
          <h2 className={styles.headerTitle}>
            Meet Arshad<span className="accent-dot">.</span>
          </h2>
        </div>
        <div className={styles.grid}>
          <motion.div
            className={styles.cardWrap}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: false, amount: 0.3 }}
            onMouseEnter={handleAboutMouseEnter}
            onMouseLeave={handleAboutMouseLeave}
            onClick={handleAboutClick}
          >
            <svg
              className={styles.watchArrow}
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

            <div className={styles.cardSlot}>
              <motion.span
                className={styles.cardBacking}
                variants={{
                  hidden: { x: "-100%", transition: { duration: 0 } },
                  shown: {
                    x: 0,
                    transition: { duration: 1, ease: [0.65, 0, 0.35, 1], delay: 0.03 },
                  },
                }}
              />
              <div className={styles.cardMat}>
                <Image
                  src="/avat-cutout.png"
                  alt="Mohammed Arshad"
                  width={448}
                  height={594}
                  className={styles.cardImage}
                />
                <video
                  ref={aboutVideoRef}
                  src="/myvid.mp4"
                  className={
                    isVideoPlaying
                      ? `${styles.cardVideo} ${styles.cardVideoPlaying}`
                      : styles.cardVideo
                  }
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              </div>

              <motion.div
                className={styles.watchPillWrap}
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
                  className={
                    isVideoPlaying
                      ? `${styles.watchPill} ${styles.watchPillHidden}`
                      : styles.watchPill
                  }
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

          <div className={styles.secondCol}>
            <div
              id="about"
              ref={aboutRef}
              className={
                aboutVisible
                  ? `${styles.aboutBlock} ${styles.visible}`
                  : styles.aboutBlock
              }
            >
              <h2 className={styles.sectionTitle}>
                About me<span className="accent-dot">.</span>
              </h2>
              <p className={styles.aboutText}>
                I&apos;m a Full Stack Developer specializing in building modern,
                responsive, and user-friendly web applications. I primarily work
                with React.js, Next.js, TypeScript, and JavaScript, alongside
                extensive experience architecting custom CMS-driven platforms
                using PHP, WordPress, and Advanced Custom Fields (ACF Pro).
              </p>
              <p className={styles.aboutText} style={{ marginTop: "16px" }}>
                I bridge the gap between intuitive frontend user experiences
                and flexible, scalable backend content systems. With backend
                experience spanning PHP, Symfony, REST APIs, and databases, I
                focus on modular component architectures, writing clean and
                maintainable code without bloated page builders, and turning
                designs into high-performance digital experiences.
              </p>
              <Link href="/contact" className={styles.moreLink}>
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

            <div className={styles.techCol}>
              <motion.div
                className={styles.techFrame}
                initial={{ rotate: 0 }}
                animate={{ rotate: aboutVisible ? -2 : 0 }}
                transition={{
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 1.2,
                }}
              >
                <motion.div
                  className={styles.techFrameBacking}
                  initial={{ x: 0, y: 0, rotate: 0 }}
                  animate={
                    aboutVisible
                      ? { x: 14, y: 14, rotate: 3 }
                      : { x: 0, y: 0, rotate: 0 }
                  }
                  transition={{
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 1.2,
                  }}
                />
                <div className={styles.techCard}>
                  <span className={styles.techBadge}>My stack</span>
                  <div className={styles.techGrid}>
                    {TECHS.map((tech, i) => (
                      <span key={tech.name} className={styles.techChipMask}>
                        <motion.div
                          className={styles.techChip}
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
                          <span className={styles.techIcon}>{tech.icon}</span>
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
