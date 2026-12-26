"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { timelineMilestones } from "@/lib/data/timeline";
import styles from "./CareerTimeline.module.css";

const WALK_END = 0.7;
const THROW_END = 0.92;
const STRIDE_COUNT = 6;

export function CareerTimeline() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", ref.current);

      const buildStories = () =>
        chapters.map((el) => {
          const q = gsap.utils.selector(el);
          const runnerEl = el.querySelector<HTMLElement>("[data-runner]");
          const tagEl = el.querySelector<HTMLElement>("[data-tag]");
          const handEl = el.querySelector<HTMLElement>("[data-hand]");
          const walkEl = el.querySelector<HTMLElement>("[data-walk]");
          const throwEl = el.querySelector<HTMLElement>("[data-throw]");
          const legBackEl = el.querySelector<HTMLElement>("[data-leg-back]");
          const legFrontEl = el.querySelector<HTMLElement>("[data-leg-front]");
          const airLines = gsap.utils.toArray<SVGElement>("[data-air-line]", el);
          const smokes = gsap.utils.toArray<SVGElement>("[data-smoke]", el);
          const arcLines = gsap.utils.toArray<SVGGeometryElement>("[data-arc]", el);
          const sparks = gsap.utils.toArray<SVGElement>("[data-spark]", el);

          const chapterW = el.clientWidth || 800;
          const runnerW = runnerEl?.offsetWidth || 87;
          const runnerH = runnerEl?.offsetHeight || 108;
          const tagW = tagEl?.offsetWidth || 120;
          const tagH = tagEl?.offsetHeight || 28;
          const startX = -10;
          const stopX = Math.max(24, chapterW - tagW - runnerW - 14);
          // Exact pixel grip inside hand.png (30% width, 34.1% above shoe sole) matched to pill bottom-left corner (4% width, 68% height)
          const gripOffsetX = runnerW * 0.305;
          const carryStartX = startX + gripOffsetX - (chapterW - 8 - tagW + tagW * 0.04);
          const carryEndX = stopX + gripOffsetX - (chapterW - 8 - tagW + tagW * 0.04);
          const carryY = -runnerH * 0.341 - (-13 + tagH * 0.68);
          const ruleEndScale = Math.min(1, (stopX + runnerW * 0.55) / chapterW);

          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

          // Horizontal rule trails behind the walking Bitmoji then completes to full width
          tl.fromTo(
            q("[data-rule]"),
            { scaleX: 0 },
            { scaleX: ruleEndScale, duration: WALK_END, ease: "none" },
            0
          ).to(q("[data-rule]"), { scaleX: 1, duration: 1 - WALK_END, ease: "power2.out" }, WALK_END);

          if (runnerEl && handEl && walkEl && throwEl && legBackEl && legFrontEl && tagEl) {
            // Explicit t=0 base states so ScrollTrigger refresh never captures mid-timeline opacity/transforms
            tl.set(walkEl, { autoAlpha: 1, y: 0 }, 0)
              .set(throwEl, { autoAlpha: 0 }, 0)
              .set([legBackEl, legFrontEl], { rotate: 0 }, 0);

            // Character walk position across the rule
            tl.fromTo(
              [runnerEl, handEl],
              { x: startX, y: 0, autoAlpha: 0 },
              { autoAlpha: 1, duration: 0.06, ease: "power1.out" },
              0
            ).to([runnerEl, handEl], { x: stopX, duration: WALK_END, ease: "none" }, 0);

            // Alternating leg strides around exact hip pivots + synchronized walk bob + air & heel smoke puffs
            const stepDur = WALK_END / STRIDE_COUNT;
            smokes.forEach((s) => tl.set(s, { autoAlpha: 0, scale: 0.35, x: 0, y: 0 }, 0));
            airLines.forEach((l) => tl.set(l, { autoAlpha: 0, scaleX: 0.4, x: 0 }, 0));

            for (let s = 0; s < STRIDE_COUNT; s++) {
              const t0 = s * stepDur;
              const crossed = s % 2 === 0;
              const frontAngle = crossed ? 44 : 0;
              const backAngle = crossed ? -46 : 0;

              tl.to(legFrontEl, { rotate: frontAngle, duration: stepDur, ease: "sine.inOut" }, t0)
                .to(legBackEl, { rotate: backAngle, duration: stepDur, ease: "sine.inOut" }, t0)
                // Whole body + legs + gripped banner lift slightly during mid-stride passing
                .to([walkEl, handEl], { y: -3, duration: stepDur * 0.5, ease: "sine.out" }, t0)
                .to(tagEl, { y: carryY - 3, duration: stepDur * 0.5, ease: "sine.out" }, t0)
                .to(
                  [walkEl, handEl],
                  { y: 0, duration: stepDur * 0.5, ease: "sine.in" },
                  t0 + stepDur * 0.5
                )
                .to(tagEl, { y: carryY, duration: stepDur * 0.5, ease: "sine.in" }, t0 + stepDur * 0.5);

              // Heel smoke puff per footstep
              const puff = smokes[s % smokes.length];
              if (puff) {
                tl.fromTo(
                  puff,
                  { x: 6, y: 0, scale: 0.4, autoAlpha: 0 },
                  {
                    x: -14,
                    y: -7,
                    scale: 1.05,
                    autoAlpha: 0.72,
                    duration: stepDur * 0.45,
                    ease: "power1.out",
                  },
                  t0
                ).to(
                  puff,
                  {
                    x: -28,
                    y: -14,
                    scale: 0.85,
                    autoAlpha: 0,
                    duration: stepDur * 0.55,
                    ease: "power1.in",
                  },
                  t0 + stepDur * 0.45
                );
              }

              // Trailing speed/air streaks pulsing while walking
              const air = airLines[s % airLines.length];
              if (air) {
                tl.fromTo(
                  air,
                  { scaleX: 0.4, x: 4, autoAlpha: 0 },
                  {
                    scaleX: 1.15,
                    x: -10,
                    autoAlpha: 0.55,
                    duration: stepDur * 0.5,
                    ease: "power1.out",
                  },
                  t0 + stepDur * 0.1
                ).to(
                  air,
                  {
                    scaleX: 0.6,
                    x: -18,
                    autoAlpha: 0,
                    duration: stepDur * 0.4,
                    ease: "power1.in",
                  },
                  t0 + stepDur * 0.6
                );
              }
            }

            // Banner carried in exact hand grip across entire walk (locked X & Y with zero 0.06 lag)
            tl.set(tagEl, { transformOrigin: "4% 68%" }, 0)
              .fromTo(
                tagEl,
                { x: carryStartX, y: carryY, rotate: -18, scale: 0.94, autoAlpha: 0 },
                { autoAlpha: 1, duration: 0.06, ease: "power1.out" },
                0
              )
              .to(
                tagEl,
                {
                  x: carryEndX,
                  rotate: -16,
                  scale: 0.96,
                  duration: WALK_END,
                  ease: "none",
                },
                0
              );

            // Switch from walk pose to throwing follow-through pose
            tl.to(
              [walkEl, handEl, ...airLines, ...smokes],
              { autoAlpha: 0, duration: 0.03, ease: "none" },
              WALK_END - 0.01
            )
              .to(throwEl, { autoAlpha: 1, duration: 0.04, ease: "power1.out" }, WALK_END)
              .to(runnerEl, { x: stopX + 10, duration: 0.08, ease: "power2.out" }, WALK_END);

            // Throw arc trails + banner flight + impact sparks
            const throwDur = THROW_END - WALK_END;
            arcLines.forEach((arc, idx) => {
              const len = arc.getTotalLength?.() || 90;
              tl.set(arc, { strokeDasharray: len, strokeDashoffset: len, autoAlpha: 0 }, 0)
                .to(
                  arc,
                  {
                    strokeDashoffset: 0,
                    autoAlpha: 0.45,
                    duration: throwDur * 0.55,
                    ease: "power1.out",
                  },
                  WALK_END + idx * 0.02
                )
                .to(
                  arc,
                  { autoAlpha: 0, duration: throwDur * 0.4, ease: "power1.in" },
                  WALK_END + throwDur * 0.55
                );
            });

            tl.to(
              tagEl,
              {
                x: carryEndX * 0.45,
                y: carryY - 38,
                rotate: 6,
                scale: 1.04,
                duration: throwDur * 0.48,
                ease: "power1.out",
              },
              WALK_END
            ).to(
              tagEl,
              {
                x: 0,
                y: 0,
                rotate: -6,
                scale: 1,
                duration: throwDur * 0.52,
                ease: "bounce.out",
              },
              WALK_END + throwDur * 0.48
            );

            sparks.forEach((sp, idx) => {
              tl.fromTo(
                sp,
                { scale: 0, autoAlpha: 0, transformOrigin: "bottom center" },
                {
                  scale: 1.1,
                  autoAlpha: 1,
                  duration: 0.06,
                  ease: "back.out(2)",
                },
                THROW_END - 0.05 + idx * 0.015
              ).to(
                sp,
                { scale: 0.4, autoAlpha: 0, duration: 0.07, ease: "power1.in" },
                THROW_END + 0.02
              );
            });

            // Bitmoji exits cleanly after throwing
            tl.to(
              runnerEl,
              { autoAlpha: 0, x: stopX + 24, duration: 0.08, ease: "power2.in" },
              THROW_END
            );
          }

          // Existing chapter content reveals (unchanged visual behavior)
          tl.fromTo(
            q("[data-fill]"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "none" },
            0
          )
            .fromTo(
              q("[data-title]"),
              { yPercent: 115 },
              { yPercent: 0, duration: 0.45, stagger: 0.06 },
              0.1
            )
            .fromTo(
              q("[data-meta]"),
              { y: 16, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.35 },
              0.3
            )
            .fromTo(
              q("[data-word]"),
              { opacity: 0.14 },
              { opacity: 1, duration: 0.1, ease: "none", stagger: { amount: 0.5 } },
              0.4
            );

          return tl;
        });

      let stories = buildStories();

      // Positions are read live: the sticky StackPanel makes cached
      // ScrollTrigger start/end values unreliable.
      const update = () => {
        const vh = window.innerHeight;
        chapters.forEach((el, i) => {
          const p = gsap.utils.clamp(
            0,
            1,
            (vh * 0.92 - el.getBoundingClientRect().top) / (vh * 0.55)
          );
          gsap.to(stories[i], {
            progress: p,
            duration: 0.5,
            ease: "power2.out",
            overwrite: true,
          });
        });
      };

      let lastWidth = ref.current?.clientWidth ?? 0;

      const onRefresh = () => {
        const nextWidth = ref.current?.clientWidth ?? 0;
        // Skip rebuilds from mobile address-bar height changes so scroll-up never flickers
        if (Math.abs(nextWidth - lastWidth) < 2) {
          update();
          return;
        }
        lastWidth = nextWidth;
        const prevProgress = stories.map((s) => s.progress());
        stories.forEach((s) => {
          gsap.killTweensOf(s);
          s.kill();
        });
        gsap.set(
          ref.current?.querySelectorAll(
            "[data-runner],[data-hand],[data-walk],[data-throw],[data-leg-back],[data-leg-front],[data-tag],[data-rule],[data-air-line],[data-smoke],[data-arc],[data-spark]"
          ) ?? [],
          { clearProps: "all" }
        );
        stories = buildStories();
        stories.forEach((s, i) => s.progress(prevProgress[i] ?? 0));
        update();
      };

      ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh });
      update();

      return () => {
        stories.forEach((t) => {
          gsap.killTweensOf(t);
          t.kill();
        });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="career-timeline" ref={ref} className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.label}>MY JOURNEY</span>
          <h2 className={styles.heading}>
            Career Timeline<span className={styles.dot}>.</span>
          </h2>
          <p className={styles.intro}>
            A journey of learning, building, and growing as a developer.
          </p>
        </header>

        <ol className={styles.list}>
          {timelineMilestones.map((m) => {
            const year = m.duration.match(/\d{4}/)?.[0] ?? "Now";
            return (
              <li key={m.id} data-chapter className={styles.chapter}>
                <span data-rule className={styles.rule} aria-hidden="true" />

                <div data-runner className={styles.runner} aria-hidden="true">
                  {/* Air speed lines trailing behind torso */}
                  <svg className={styles.airTrail} viewBox="0 0 38 22" fill="none">
                    <line
                      data-air-line
                      x1="6"
                      y1="6"
                      x2="34"
                      y2="6"
                      stroke="rgba(7,8,15,0.32)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <line
                      data-air-line
                      x1="12"
                      y1="14"
                      x2="36"
                      y2="14"
                      stroke="rgba(7,8,15,0.22)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Heel dust / smoke puffs kicking up along the line */}
                  <svg className={styles.smokeTrail} viewBox="0 0 48 28" fill="none">
                    <g data-smoke>
                      <circle cx="32" cy="21" r="4.5" fill="rgba(113,113,122,0.45)" />
                      <circle cx="37" cy="22" r="3.5" fill="rgba(161,161,170,0.45)" />
                      <circle cx="28" cy="23" r="3" fill="rgba(161,161,170,0.35)" />
                    </g>
                    <g data-smoke>
                      <circle cx="30" cy="20" r="5" fill="rgba(113,113,122,0.4)" />
                      <circle cx="36" cy="21" r="3.8" fill="rgba(161,161,170,0.4)" />
                    </g>
                    <g data-smoke>
                      <circle cx="33" cy="21" r="4.2" fill="rgba(113,113,122,0.42)" />
                      <circle cx="28" cy="22" r="3.2" fill="rgba(161,161,170,0.38)" />
                    </g>
                  </svg>

                  <div data-walk className={styles.runnerGroup}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-leg-back
                      src="/bitmoji/leg-back.png"
                      alt=""
                      className={`${styles.runnerLayer} ${styles.legBack}`}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-leg-front
                      src="/bitmoji/leg-front.png"
                      alt=""
                      className={`${styles.runnerLayer} ${styles.legFront}`}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-upper
                      src="/bitmoji/walk-upper.png"
                      alt=""
                      className={styles.runnerLayer}
                    />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    data-throw
                    src="/bitmoji/throw.png"
                    alt=""
                    className={styles.runnerLayer}
                  />
                </div>

                {/* Throw arc trails & landing sparks near final banner landing spot */}
                <svg className={styles.throwEffects} viewBox="0 0 160 74" fill="none" aria-hidden="true">
                  <path
                    data-arc
                    d="M 18 32 Q 66 4 114 38"
                    stroke="rgba(7,8,15,0.28)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    data-arc
                    d="M 24 38 Q 68 12 108 42"
                    stroke="rgba(7,8,15,0.18)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <line
                    data-spark
                    x1="126"
                    y1="30"
                    x2="132"
                    y2="18"
                    stroke="var(--card-orange)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <line
                    data-spark
                    x1="138"
                    y1="33"
                    x2="147"
                    y2="25"
                    stroke="var(--card-orange)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-hand
                  src="/bitmoji/hand.png"
                  alt=""
                  aria-hidden="true"
                  className={styles.handOverlay}
                />

                <span data-tag className={styles.tag}>
                  {m.category}
                </span>

                <div className={styles.year} aria-hidden="true">
                  <span>{year}</span>
                  <span data-fill className={styles.fill}>
                    {year}
                  </span>
                </div>

                <div>
                  <span className={styles.number}>#{m.number}</span>
                  <h3 className={styles.title}>
                    {m.title.split(" ").map((w, i) => (
                      <span key={i}>
                        <span className={styles.mask}>
                          <span data-title>{w}</span>
                        </span>{" "}
                      </span>
                    ))}
                  </h3>
                  <div data-meta className={styles.meta}>
                    <strong>{m.organization}</strong>
                    <span>{m.duration}</span>
                  </div>
                  <p className={styles.text}>
                    {m.description.split(" ").map((w, i) => (
                      <span key={i}>
                        <span data-word>{w}</span>{" "}
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className={styles.cue}>
          <span>Scroll to explore</span>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
