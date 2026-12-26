const RUNNER_LAYER_CLASS = "absolute inset-0 h-full w-full select-none object-contain";

/**
 * Walking + throwing Bitmoji rig with trailing air streaks and heel smoke puffs.
 */
export function BitmojiRunner() {
  return (
    <>
      <div
        data-runner
        className="pointer-events-none absolute -top-[71px] left-0 z-[2] h-[72px] w-[58px] will-change-[transform,opacity] md:-top-[107px] md:h-[108px] md:w-[87px] motion-reduce:hidden"
        aria-hidden="true"
      >
        <svg
          className="pointer-events-none absolute bottom-[18px] -left-[24px] h-[16px] w-[28px] overflow-visible md:bottom-[26px] md:-left-[34px] md:h-[22px] md:w-[38px]"
          viewBox="0 0 38 22"
          fill="none"
        >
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

        <svg
          className="pointer-events-none absolute -bottom-[2px] -left-[26px] h-[22px] w-[36px] overflow-visible md:-left-[36px] md:h-[28px] md:w-[48px]"
          viewBox="0 0 48 28"
          fill="none"
        >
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

        <div data-walk className="absolute inset-0 h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-leg-back
            src="/bitmoji/leg-back.webp"
            alt=""
            className={`${RUNNER_LAYER_CLASS} origin-[32.7%_72%]`}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-leg-front
            src="/bitmoji/leg-front.webp"
            alt=""
            className={`${RUNNER_LAYER_CLASS} origin-[42.7%_72%]`}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-upper
            src="/bitmoji/walk-upper.webp"
            alt=""
            className={RUNNER_LAYER_CLASS}
          />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-throw
          src="/bitmoji/throw.webp"
          alt=""
          className={RUNNER_LAYER_CLASS}
        />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-hand
        src="/bitmoji/hand.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -top-[71px] left-0 z-[4] h-[72px] w-[58px] select-none object-contain will-change-[transform,opacity] md:-top-[107px] md:h-[108px] md:w-[87px] motion-reduce:hidden"
      />
    </>
  );
}

/**
 * Curved throw trails and landing accent sparks behind each thrown milestone banner.
 */
export function ThrowEffects() {
  return (
    <svg
      className="pointer-events-none absolute -top-[50px] right-[4px] z-[2] h-[56px] w-[120px] overflow-visible md:-top-[64px] md:h-[74px] md:w-[160px] motion-reduce:hidden"
      viewBox="0 0 160 74"
      fill="none"
      aria-hidden="true"
    >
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
  );
}
