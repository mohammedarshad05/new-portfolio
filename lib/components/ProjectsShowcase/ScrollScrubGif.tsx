"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type MotionValue, useMotionValueEvent, useSpring } from "framer-motion";
import { type DecodedGif, decodeGifFrames } from "@/lib/utils/gifFrames";

type Props = {
  src: string;
  fallbackSrc: string;
  alt: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  wrapClassName?: string;
  mediaClassName?: string;
};

/**
 * Decodes an animated GIF into an offscreen frame buffer and paints
 * the exact frame corresponding to scroll progress—never auto-playing.
 */
export function ScrollScrubGif({
  src,
  fallbackSrc,
  alt,
  progress,
  start,
  end,
  wrapClassName,
  mediaClassName,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const decodedRef = useRef<DecodedGif | null>(null);
  const lastIndexRef = useRef<number>(-1);
  const [ready, setReady] = useState(false);

  const smoothProgress = useSpring(progress, {
    stiffness: 70,
    damping: 24,
    mass: 0.6,
  });

  const drawForProgress = useCallback(
    (scrollValue: number) => {
      const decoded = decodedRef.current;
      const canvas = canvasRef.current;
      if (!decoded || !canvas || decoded.frames.length === 0) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const span = end - start;
      const t =
        prefersReducedMotion || span <= 0
          ? 0
          : Math.min(1, Math.max(0, (scrollValue - start) / span));

      const frameIndex = Math.min(
        decoded.frames.length - 1,
        Math.floor(t * decoded.frames.length)
      );

      if (frameIndex === lastIndexRef.current) return;
      lastIndexRef.current = frameIndex;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(decoded.frames[frameIndex], 0, 0);
    },
    [start, end]
  );

  useEffect(() => {
    const controller = new AbortController();
    decodedRef.current = null;
    lastIndexRef.current = -1;

    decodeGifFrames(src, controller.signal)
      .then((decoded) => {
        if (controller.signal.aborted) return;
        decodedRef.current = decoded;

        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = decoded.width;
          canvas.height = decoded.height;
        }

        drawForProgress(smoothProgress.get());
        setReady(true);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
      });

    return () => {
      controller.abort();
    };
  }, [src, smoothProgress, drawForProgress]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    drawForProgress(latest);
  });

  return (
    <div className={wrapClassName}>
      {!ready && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fallbackSrc} alt={alt} loading="lazy" className={mediaClassName} />
      )}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className={mediaClassName}
        style={{ opacity: ready ? 1 : 0 }}
      />
    </div>
  );
}
