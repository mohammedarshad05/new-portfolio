"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  type MotionStyle,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { ThreeHangingTag } from "@/lib/components/HangingTag";
import { projects } from "@/lib/data/projects";
import { largeViewportHeight } from "@/lib/utils/viewport";
import { ScrollScrubGif } from "./ScrollScrubGif";
import styles from "./ProjectsShowcase.module.css";

const SHOWCASE = projects.slice(0, 3);
const COUNT = SHOWCASE.length;

const OPEN_END = 0.16;
const WEIGHTS = SHOWCASE.map((_, i) => (i === 1 ? 1.6 : 1));
const TOTAL_WEIGHT = WEIGHTS.reduce((a, b) => a + b, 0);
const RANGES = SHOWCASE.map((_, i) => {
  const prev = WEIGHTS.slice(0, i).reduce((a, b) => a + b, 0);
  return {
    start: OPEN_END + (1 - OPEN_END) * (prev / TOTAL_WEIGHT),
    end: OPEN_END + (1 - OPEN_END) * ((prev + WEIGHTS[i]) / TOTAL_WEIGHT),
  };
});

const LID_START = -76;
const LID_END = 8;

const CORNER_CENTER = 16;
const EDGE_RADIUS = 17;
const CORNER_SEGMENTS = 4;
const SEGMENT_WIDTH = 7.5;

const px = (n: number) => (n >= 0 ? `+ ${n.toFixed(2)}px` : `- ${(-n).toFixed(2)}px`);

const cornerSegments = (side: "left" | "right") =>
  Array.from({ length: CORNER_SEGMENTS }, (_, i) => {
    const theta = (side === "left" ? 180 : 270) + (90 / CORNER_SEGMENTS) * (i + 0.5);
    const rad = (theta * Math.PI) / 180;
    const dx = EDGE_RADIUS * Math.cos(rad) - SEGMENT_WIDTH / 2;
    const y = CORNER_CENTER + EDGE_RADIUS * Math.sin(rad);
    return {
      left:
        side === "left"
          ? `calc(${CORNER_CENTER}px ${px(dx)})`
          : `calc(100% - ${CORNER_CENTER}px ${px(dx)})`,
      top: `calc(${y.toFixed(2)}px - var(--lid-depth))`,
      width: SEGMENT_WIDTH,
      transform: `rotateZ(${theta - 270}deg) rotateX(90deg)`,
    };
  });

const EDGE_CORNERS = [...cornerSegments("left"), ...cornerSegments("right")];

export function ProjectsShowcase() {
  const scrubRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  const scrollYProgress = useMotionValue(0);

  useEffect(() => {
    const update = () => {
      const el = scrubRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const range = rect.height - largeViewportHeight();
      scrollYProgress.set(range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrollYProgress]);

  const lidAngle = useTransform(scrollYProgress, [0, OPEN_END], [LID_START, LID_END]);
  const deckShade = useTransform(scrollYProgress, [0, OPEN_END], [0.85, 0.2]);
  const glintPos = useTransform(scrollYProgress, [0, OPEN_END], ["15%", "85%"]);
  const screenOn = useTransform(scrollYProgress, [OPEN_END * 0.6, OPEN_END], [0, 1]);
  const captionOpacity = useTransform(scrollYProgress, [OPEN_END * 0.8, OPEN_END], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const found = RANGES.findIndex((r) => v < r.end);
    setActive(found === -1 ? COUNT - 1 : found);
  });

  const project = SHOWCASE[active];

  const scrollToProject = (i: number) => {
    const el = scrubRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const range = rect.height - largeViewportHeight();
    const { start, end } = RANGES[i];
    const target = start + (end - start) * 0.12;
    window.scrollTo({ top: window.scrollY + rect.top + range * target, behavior: "smooth" });
  };

  return (
    <section id="projects" ref={scrubRef} className={styles.scrub}>
      <div className={styles.stage}>
        <div className={styles.head}>
          <ThreeHangingTag label="Featured Projects" pin="dark" />
          <h2 className={styles.title}>
            Things I&apos;ve built<span className="accent-dot">.</span>
          </h2>
        </div>

        <div className={styles.body}>
          <div className={styles.laptop}>
            <div className={styles.lidWrap}>
              <div className={styles.deck}>
                <span className={styles.keyboard} />
                <span className={styles.trackpad} />
                <motion.span className={styles.deckShade} style={{ opacity: deckShade }} />
              </div>
              <div className={styles.front}>
                <span className={styles.notch} />
              </div>
              <motion.div
                className={styles.lid}
                style={{ rotateX: lidAngle, "--glint-pos": glintPos } as MotionStyle}
              >
                <span className={styles.edgeTop} />
                {EDGE_CORNERS.map((segment, i) => (
                  <span key={i} className={styles.edgeCorner} style={segment} />
                ))}
                <span className={`${styles.edgeSide} ${styles.edgeLeft}`} />
                <span className={`${styles.edgeSide} ${styles.edgeRight}`} />
                <div className={styles.lidFront}>
                  <span className={styles.camera} />
                  <div className={styles.screen}>
                    <motion.div className={styles.screenContent} style={{ opacity: screenOn }}>
                      {SHOWCASE.map((p, i) => {
                        const { start, end } = RANGES[i];
                        const isActive = i === active;

                        return (
                          <motion.div
                            key={p.id}
                            className={styles.shotLayer}
                            initial={false}
                            animate={{
                              opacity: isActive ? 1 : 0,
                              scale: isActive ? 1 : i < active ? 0.96 : 1.04,
                              filter: isActive ? "blur(0px)" : "blur(8px)",
                            }}
                            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                            style={{
                              zIndex: isActive ? 2 : 1,
                              pointerEvents: isActive ? "auto" : "none",
                            }}
                          >
                            {p.gif ? (
                              <ScrollScrubGif
                                src={p.gif}
                                fallbackSrc={p.image}
                                alt={p.title}
                                progress={scrollYProgress}
                                start={start}
                                end={end}
                                wrapClassName={styles.shotWrap}
                                mediaClassName={styles.shotMedia}
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.image}
                                alt={p.title}
                                loading="lazy"
                                className={styles.shot}
                              />
                            )}
                          </motion.div>
                        );
                      })}
                    </motion.div>
                    <span className={styles.glare} />
                  </div>
                </div>
                <div className={styles.lidBack} />
              </motion.div>
            </div>
          </div>

          <motion.ol className={styles.index} style={{ opacity: captionOpacity }}>
            {SHOWCASE.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={
                    i === active ? `${styles.indexItem} ${styles.indexActive}` : styles.indexItem
                  }
                  onClick={() => scrollToProject(i)}
                >
                  {p.title}
                </button>
              </li>
            ))}
          </motion.ol>

          <motion.div className={styles.caption} style={{ opacity: captionOpacity }}>
            <div className={styles.captionFrame}>
              <span className={styles.captionBacking} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.id}
                  className={styles.captionCard}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className={styles.projectTitle}>{project.title}</h3>
                  <p className={styles.projectText}>{project.description}</p>
                  <div className={styles.chips}>
                    {project.tech.map((t) => (
                      <span key={t} className={styles.chip}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className={styles.links}>
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${styles.link} ${styles.linkPrimary}`}
                    >
                      Site ↗
                    </a>
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.link}
                      >
                        GitHub ↗
                      </a>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className={styles.footer}>
              <div className={styles.dots}>
                {SHOWCASE.map((p, i) => (
                  <span
                    key={p.id}
                    className={i === active ? `${styles.dot} ${styles.dotActive}` : styles.dot}
                  />
                ))}
              </div>
              <span className={styles.seeAllWrap}>
                <span className={styles.seeAllBacking} />
                <Link href="/projects" className={styles.seeAll}>
                  See all projects
                </Link>
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
