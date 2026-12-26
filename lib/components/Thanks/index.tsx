"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { GLYPHS } from "./glyphs";

type Point = [x: number, y: number];
type Spot = { hit: Point; rest: Point; tilt: number };
type Badge = {
  label: string;
  tone: "light" | "dark" | "orange";
  width: number;
  letter: number; // index of the letter it strikes
  wide: Spot;
  narrow: Spot;
};

const onTop = (x: number, y: number, tilt: number): Spot => ({ hit: [x, y], rest: [x, y], tilt });
const toFloor = (hit: Point, rest: Point, tilt: number): Spot => ({ hit, rest, tilt });

// Array order is drop order: the three that bounce down to the floor go first.
const BADGES: Badge[] = [
  { label: "WordPress", tone: "light", width: 228, letter: 0,
    wide: toFloor([105, 378], [160, 552], -4), narrow: toFloor([150, 454], [260, 690], -4) },
  { label: "MySQL", tone: "dark", width: 165, letter: 2,
    wide: toFloor([500, 378], [575, 558], 2), narrow: toFloor([510, 454], [580, 800], 2) },
  { label: "Tailwind CSS", tone: "orange", width: 259, letter: 5,
    wide: toFloor([1070, 378], [1030, 556], 4), narrow: toFloor([1040, 454], [900, 694], 4) },
  { label: "React", tone: "light", width: 146, letter: 0,
    wide: onTop(140, 372, -7), narrow: onTop(165, 450, -6) },
  { label: "TypeScript", tone: "light", width: 223, letter: 2,
    wide: onTop(560, 372, 5), narrow: onTop(600, 452, 2) },
  { label: "PHP", tone: "orange", width: 121, letter: 1,
    wide: onTop(345, 372, -10), narrow: onTop(1030, 448, -8) },
  { label: "Symfony", tone: "dark", width: 193, letter: 4,
    wide: onTop(985, 372, 3), narrow: onTop(830, 352, 6) },
  { label: "Next.js", tone: "dark", width: 157, letter: 3,
    wide: onTop(780, 366, -5), narrow: onTop(370, 350, -7) },
];

const TONES = {
  light: { face: "#ffffff", side: "#d4d4d8", text: "var(--text)" },
  dark: { face: "var(--accent)", side: "#3f3f46", text: "#ffffff" },
  orange: { face: "var(--card-orange)", side: "#bd7436", text: "var(--text)" },
};

// Syne is very wide, so the letters are stretched taller to read as a sculpture.
const SX = 0.15;
const SY = 0.24;
const LETTERS = [
  { char: "T", x: 66, tilt: -5 },
  { char: "H", x: 231, tilt: 1 },
  { char: "A", x: 423, tilt: -1 },
  { char: "N", x: 597, tilt: 1 },
  { char: "K", x: 792, tilt: -1 },
  { char: "S", x: 974, tilt: 5 },
] as const;
const ADVANCE = { T: 1100, H: 1280, A: 1160, N: 1300, K: 1215, S: 1056 };

const DROP_FROM = -320;
const NARROW_QUERY = "(max-width: 700px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** One badge's fall, impact and bounces. Time scales with √distance, like gravity. */
function addDrop(
  tl: gsap.core.Timeline,
  el: Element,
  letter: Element,
  { hit, rest, tilt }: Spot,
  start: number,
  side: number
) {
  let t = start;
  let y = DROP_FROM;
  const move = (toY: number, toX: number, rotation: number, rising = false) => {
    const duration = Math.sqrt(Math.abs(toY - y));
    tl.to(el, { y: toY, duration, ease: rising ? "power1.out" : "power1.in" }, t);
    tl.to(el, { x: toX, rotation, duration, ease: "none" }, t);
    t += duration;
    y = toY;
  };

  tl.set(el, { x: hit[0] - side * 30, y: DROP_FROM, rotation: side * 40, autoAlpha: 0 }, 0);
  tl.set(letter, { y: 0 }, 0);
  tl.set(el, { autoAlpha: 1 }, start);
  move(hit[1], hit[0], side * 12);

  // The struck letter gives a little, then recovers.
  tl.to(letter, { y: 5, duration: 1.5, ease: "power1.out" }, t)
    .to(letter, { y: 0, duration: 4, ease: "power2.out" }, t + 1.5);

  const dx = rest[0] - hit[0];
  move(hit[1] - 70, hit[0] + dx * 0.4 + side * 8, tilt - side * 10, true);
  move(rest[1], hit[0] + dx * 0.8 + side * 12, tilt + side * 4);
  move(rest[1] - 18, hit[0] + dx * 0.93 + side * 6, tilt - side * 3, true);
  move(rest[1], rest[0], tilt + side);
  move(rest[1] - 4, rest[0], tilt, true);
  move(rest[1], rest[0], tilt);
}

export function Thanks() {
  const trackRef = useRef<HTMLElement>(null);
  const narrow = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false
  );
  const layout = narrow ? "narrow" : "wide";
  const baseline = narrow ? 660 : 560;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const mm = gsap.matchMedia(track);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const badges = gsap.utils.toArray<SVGGElement>("[data-badge]", track);
      const letters = gsap.utils.toArray<SVGGElement>("[data-letter]", track);
      const streaks = gsap.utils.toArray<SVGGElement>("[data-streak]", track);
      const tl = gsap.timeline({ paused: true }).timeScale(42);

      BADGES.forEach((badge, i) => {
        const spot = badge[layout];
        const start = i * 9 + 0.5;
        addDrop(tl, badges[i], letters[badge.letter], spot, start, i % 2 ? -1 : 1);
        // Speed lines travel with the badge and vanish on impact.
        const impact = start + Math.sqrt(spot.hit[1] - DROP_FROM);
        tl.fromTo(
          streaks[i],
          { opacity: 1 },
          { opacity: 0, duration: 4, immediateRender: false },
          impact - 4
        );
      });

      // Accent marks pop once everything has landed.
      tl.from("[data-spark]", {
        scale: 0,
        transformOrigin: "50% 50%",
        duration: 6,
        ease: "back.out(2)",
      });

      let active = false;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.intersectionRatio >= 0.3 && !active) {
            active = true;
            tl.restart();
          } else if (!entry.isIntersecting && active) {
            active = false;
            tl.pause(0);
          }
        },
        { threshold: [0, 0.3] }
      );
      observer.observe(track);

      return () => observer.disconnect();
    });

    return () => mm.revert();
  }, [layout]);

  return (
    <section
      ref={trackRef}
      id="thanks"
      aria-labelledby="thanks-title"
      className="flex min-h-svh flex-col items-center justify-center overflow-hidden px-[16px] py-[48px] motion-reduce:min-h-0 motion-reduce:py-[100px]"
    >
      <h2 id="thanks-title" className="sr-only">
        Thanks
      </h2>

      <svg
        key={layout}
        viewBox={narrow ? "0 0 1200 880" : "0 0 1200 600"}
        className="max-h-[72svh] w-full max-w-[1440px] overflow-visible"
        role="img"
        aria-label={`THANKS in 3D letters, surrounded by ${BADGES.map((b) => b.label).join(", ")}`}
      >
        {LETTERS.map(({ char, x, tilt }) => {
          const half = (ADVANCE[char] * SX) / 2;
          return (
            <g key={char} data-letter>
              <g transform={`translate(${x + half} ${baseline}) rotate(${tilt})`}>
                {/* Stacked copies form the extruded side; the last one is the face. */}
                {Array.from({ length: 13 }, (_, i) => 12 - i).map((d) => (
                  <path
                    key={d}
                    d={GLYPHS[char]}
                    transform={`translate(${d - half} ${-d * 0.7}) scale(${SX} ${-SY})`}
                    fill={d ? "#34353e" : "var(--accent)"}
                  />
                ))}
              </g>
            </g>
          );
        })}

        <g stroke="var(--card-orange)" strokeWidth="9" strokeLinecap="round">
          <path data-spark d={`M30 ${baseline - 195}l26 18 M68 ${baseline - 232}l14 34`} />
          <path data-spark d={`M1150 ${baseline - 90}l30 -28 M1160 ${baseline - 58}l36 -12`} />
        </g>

        {BADGES.map((badge) => {
          const { rest, tilt } = badge[layout];
          const tone = TONES[badge.tone];
          const w = badge.width;
          return (
            <g key={badge.label} data-badge transform={`translate(${rest[0]} ${rest[1]}) rotate(${tilt})`}>
              <g transform={`scale(${narrow ? 1.9 : 1})`}>
                <path
                  data-streak
                  d={`M${-w * 0.28} -36v-90 M0 -36v-130 M${w * 0.28} -36v-70`}
                  stroke="#e4e4e7"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0"
                />
                <rect x={-w / 2 + 4} y="-20" width={w} height="52" rx="18" fill={tone.side} />
                <rect x={-w / 2} y="-26" width={w} height="52" rx="18" fill={tone.face} stroke={tone.side} />
                <text
                  y="7"
                  textAnchor="middle"
                  fill={tone.text}
                  fontSize="20"
                  fontWeight="700"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {badge.label}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      <p className="mt-[24px] text-center text-[clamp(1rem,1.8vw,1.5rem)] text-[var(--text-muted)]">
        For visiting my portfolio. Let&apos;s build something{" "}
        <span className="relative inline-block font-extrabold text-[var(--card-orange)]">
          amazing
          <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 top-full h-[8px] w-full">
            <path d="M2 8Q50 0 98 4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>{" "}
        together.
      </p>
    </section>
  );
}
