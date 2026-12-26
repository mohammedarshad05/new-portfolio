"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { timelineMilestones } from "@/lib/data/timeline";
import { BitmojiRunner, ThrowEffects } from "./BitmojiEffects";

const WALK_END = 0.7;
const THROW_END = 0.92;
const STRIDE_COUNT = 6;

const CLEAR_TARGETS =
  "[data-runner],[data-hand],[data-walk],[data-throw],[data-leg-back],[data-leg-front],[data-tag],[data-rule],[data-air-line],[data-smoke],[data-arc],[data-spark]";

/**
 * Builds the paused GSAP timeline for one milestone chapter.
 */
function buildChapterStory(el: HTMLElement): gsap.core.Timeline {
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
  const gripOffsetX = runnerW * 0.305;
  const carryStartX = startX + gripOffsetX - (chapterW - 8 - tagW + tagW * 0.04);
  const carryEndX = stopX + gripOffsetX - (chapterW - 8 - tagW + tagW * 0.04);
  const carryY = -runnerH * 0.341 - (-13 + tagH * 0.68);
  const ruleEndScale = Math.min(1, (stopX + runnerW * 0.55) / chapterW);

  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

  tl.fromTo(
    q("[data-rule]"),
    { scaleX: 0 },
    { scaleX: ruleEndScale, duration: WALK_END, ease: "none" },
    0
  ).to(q("[data-rule]"), { scaleX: 1, duration: 1 - WALK_END, ease: "power2.out" }, WALK_END);

  if (runnerEl && handEl && walkEl && throwEl && legBackEl && legFrontEl && tagEl) {
    tl.set(walkEl, { autoAlpha: 1, y: 0 }, 0)
      .set(throwEl, { autoAlpha: 0 }, 0)
      .set([legBackEl, legFrontEl], { rotate: 0 }, 0);

    tl.fromTo(
      [runnerEl, handEl],
      { x: startX, y: 0, autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.06, ease: "power1.out" },
      0
    ).to([runnerEl, handEl], { x: stopX, duration: WALK_END, ease: "none" }, 0);

    const stepDur = WALK_END / STRIDE_COUNT;
    smokes.forEach((s) => tl.set(s, { autoAlpha: 0, scale: 0.35, x: 0, y: 0 }, 0));
    airLines.forEach((l) => tl.set(l, { autoAlpha: 0, scaleX: 0.4, x: 0 }, 0));

    for (let s = 0; s < STRIDE_COUNT; s++) {
      const t0 = s * stepDur;
      const crossed = s % 2 === 0;

      tl.to(legFrontEl, { rotate: crossed ? 44 : 0, duration: stepDur, ease: "sine.inOut" }, t0)
        .to(legBackEl, { rotate: crossed ? -46 : 0, duration: stepDur, ease: "sine.inOut" }, t0)
        .to([walkEl, handEl], { y: -3, duration: stepDur * 0.5, ease: "sine.out" }, t0)
        .to(tagEl, { y: carryY - 3, duration: stepDur * 0.5, ease: "sine.out" }, t0)
        .to([walkEl, handEl], { y: 0, duration: stepDur * 0.5, ease: "sine.in" }, t0 + stepDur * 0.5)
        .to(tagEl, { y: carryY, duration: stepDur * 0.5, ease: "sine.in" }, t0 + stepDur * 0.5);

      const puff = smokes[s % smokes.length];
      if (puff) {
        tl.fromTo(
          puff,
          { x: 6, y: 0, scale: 0.4, autoAlpha: 0 },
          { x: -14, y: -7, scale: 1.05, autoAlpha: 0.72, duration: stepDur * 0.45, ease: "power1.out" },
          t0
        ).to(
          puff,
          { x: -28, y: -14, scale: 0.85, autoAlpha: 0, duration: stepDur * 0.55, ease: "power1.in" },
          t0 + stepDur * 0.45
        );
      }

      const air = airLines[s % airLines.length];
      if (air) {
        tl.fromTo(
          air,
          { scaleX: 0.4, x: 4, autoAlpha: 0 },
          { scaleX: 1.15, x: -10, autoAlpha: 0.55, duration: stepDur * 0.5, ease: "power1.out" },
          t0 + stepDur * 0.1
        ).to(
          air,
          { scaleX: 0.6, x: -18, autoAlpha: 0, duration: stepDur * 0.4, ease: "power1.in" },
          t0 + stepDur * 0.6
        );
      }
    }

    tl.set(tagEl, { transformOrigin: "4% 68%" }, 0)
      .fromTo(
        tagEl,
        { x: carryStartX, y: carryY, rotate: -18, scale: 0.94, autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.06, ease: "power1.out" },
        0
      )
      .to(tagEl, { x: carryEndX, rotate: -16, scale: 0.96, duration: WALK_END, ease: "none" }, 0);

    tl.to(
      [walkEl, handEl, ...airLines, ...smokes],
      { autoAlpha: 0, duration: 0.03, ease: "none" },
      WALK_END - 0.01
    )
      .to(throwEl, { autoAlpha: 1, duration: 0.04, ease: "power1.out" }, WALK_END)
      .to(runnerEl, { x: stopX + 10, duration: 0.08, ease: "power2.out" }, WALK_END);

    const throwDur = THROW_END - WALK_END;
    arcLines.forEach((arc, idx) => {
      const len = arc.getTotalLength?.() || 90;
      tl.set(arc, { strokeDasharray: len, strokeDashoffset: len, autoAlpha: 0 }, 0)
        .to(
          arc,
          { strokeDashoffset: 0, autoAlpha: 0.45, duration: throwDur * 0.55, ease: "power1.out" },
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
      { x: 0, y: 0, rotate: -6, scale: 1, duration: throwDur * 0.52, ease: "bounce.out" },
      WALK_END + throwDur * 0.48
    );

    sparks.forEach((sp, idx) => {
      tl.fromTo(
        sp,
        { scale: 0, autoAlpha: 0, transformOrigin: "bottom center" },
        { scale: 1.1, autoAlpha: 1, duration: 0.06, ease: "back.out(2)" },
        THROW_END - 0.05 + idx * 0.015
      ).to(
        sp,
        { scale: 0.4, autoAlpha: 0, duration: 0.07, ease: "power1.in" },
        THROW_END + 0.02
      );
    });

    tl.to(
      runnerEl,
      { autoAlpha: 0, x: stopX + 24, duration: 0.08, ease: "power2.in" },
      THROW_END
    );
  }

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
}

export function CareerTimeline() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", ref.current);
      let stories = chapters.map(buildChapterStory);

      const update = () => {
        const vh = window.innerHeight;
        chapters.forEach((el, i) => {
          const p = gsap.utils.clamp(
            0,
            1,
            (vh * 0.92 - el.getBoundingClientRect().top) / (vh * 0.55)
          );
          gsap.to(stories[i], { progress: p, duration: 0.5, ease: "power2.out", overwrite: true });
        });
      };

      let lastWidth = ref.current?.clientWidth ?? 0;

      const onRefresh = () => {
        const nextWidth = ref.current?.clientWidth ?? 0;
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
        gsap.set(ref.current?.querySelectorAll(CLEAR_TARGETS) ?? [], { clearProps: "all" });
        stories = chapters.map(buildChapterStory);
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
    <section
      id="career-timeline"
      ref={ref}
      className="w-full overflow-clip bg-[var(--bg)] px-[20px] pt-[112px] pb-[96px] text-[var(--text)] md:px-[40px] md:pt-[144px] md:pb-[112px]"
    >
      <div className="mx-auto max-w-[1100px]">
        <header className="mb-[88px]">
          <span className="inline-block -rotate-6 rounded-[8px] bg-[var(--text)] px-[16px] py-[8px] text-[0.85rem] font-extrabold text-[var(--bg)]">
            MY JOURNEY
          </span>
          <h2 className="mt-[20px] text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-extrabold tracking-[-0.02em]">
            Career Timeline<span className="text-[var(--card-orange)]">.</span>
          </h2>
          <p className="mt-[16px] max-w-[52ch] leading-[1.7] text-[var(--text-muted)]">
            A journey of learning, building, and growing as a developer.
          </p>
        </header>

        <ol className="list-none">
          {timelineMilestones.map((m) => {
            const year = m.duration.match(/\d{4}/)?.[0] ?? "Now";
            return (
              <li
                key={m.id}
                data-chapter
                className="group/chapter relative grid gap-[24px] pt-[56px] pb-[80px] md:grid-cols-[5fr_6fr] md:gap-[56px] md:pt-[80px] md:pb-[112px] md:even:grid-cols-[6fr_5fr]"
              >
                <span
                  data-rule
                  className="absolute top-0 left-0 h-[2px] w-full origin-left bg-[var(--text)]"
                  aria-hidden="true"
                />
                <BitmojiRunner />
                <ThrowEffects />

                <span
                  data-tag
                  className="absolute -top-[13px] right-[8px] z-[3] -rotate-6 rounded-[8px] bg-[var(--card-orange)] px-[12px] py-[5px] [font:500_0.72rem_var(--font-mono)] whitespace-nowrap text-[var(--text)]"
                >
                  {m.category}
                </span>

                <div
                  className="relative justify-self-start self-start text-[clamp(4.25rem,10vw,8rem)] leading-none font-extrabold tracking-[-0.04em] md:group-even/chapter:order-2 md:group-even/chapter:justify-self-end"
                  aria-hidden="true"
                >
                  <span className="text-[var(--border)]">{year}</span>
                  <span data-fill className="absolute inset-0 text-[var(--card-orange)]">
                    {year}
                  </span>
                </div>

                <div>
                  <span className="[font:500_0.8rem_var(--font-mono)] text-[var(--text-muted)]">
                    #{m.number}
                  </span>
                  <h3 className="mt-[8px] text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.15] font-extrabold tracking-[-0.02em]">
                    {m.title.split(" ").map((w, i) => (
                      <span key={i}>
                        <span className="inline-block overflow-hidden pb-[0.12em] align-top">
                          <span data-title className="inline-block">
                            {w}
                          </span>
                        </span>{" "}
                      </span>
                    ))}
                  </h3>
                  <div data-meta className="mt-[16px] flex flex-col gap-[4px]">
                    <strong className="font-bold">{m.organization}</strong>
                    <span className="[font:400_0.82rem_var(--font-mono)] text-[var(--text-muted)]">
                      {m.duration}
                    </span>
                  </div>
                  <p className="mt-[24px] max-w-[46ch] text-[clamp(1.05rem,1.7vw,1.35rem)] leading-[1.65]">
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

        <div className="flex flex-col items-center gap-[8px] [font:500_0.75rem_var(--font-mono)] text-[var(--text-muted)]">
          <span>Scroll to explore</span>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
