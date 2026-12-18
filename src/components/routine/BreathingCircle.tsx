"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cx } from "@/lib/cx";

const MIN_SCALE = 0.56;
const MAX_SCALE = 1;
const ease = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, p)));

/** Escala (0..1) del ciclo respiratorio en un instante dado. */
export function breathProgress(seconds: number, inhale: number, exhale: number): number {
  const t = seconds % (inhale + exhale);
  return t < inhale ? ease(t / inhale) : 1 - ease((t - inhale) / exhale);
}

interface BreathingCircleProps {
  inhale: number;
  exhale: number;
  elapsedRef: RefObject<number>;
  circleClassName: string;
  ringClassName: string;
  reducedMotion: boolean;
  children?: ReactNode;
}

/** Círculo que se expande al inspirar y se recoge al soltar el aire, sincronizado con el temporizador. */
export function BreathingCircle({
  inhale,
  exhale,
  elapsedRef,
  circleClassName,
  ringClassName,
  reducedMotion,
  children,
}: BreathingCircleProps) {
  const circleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const render = () => {
      const el = circleRef.current;
      if (el) {
        const p = breathProgress(elapsedRef.current / 1000, inhale, exhale);
        if (reducedMotion) {
          el.style.transform = "scale(0.82)";
          el.style.opacity = String(0.45 + 0.55 * p);
        } else {
          el.style.transform = `scale(${MIN_SCALE + (MAX_SCALE - MIN_SCALE) * p})`;
          el.style.opacity = "1";
        }
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [inhale, exhale, elapsedRef, reducedMotion]);

  return (
    <div className="relative grid size-[min(72vw,17rem)] place-items-center">
      <div aria-hidden className={cx("absolute inset-0 rounded-full border", ringClassName)} />
      <div
        aria-hidden
        className={cx("absolute inset-[22%] rounded-full border border-dashed opacity-60", ringClassName)}
      />
      <div
        ref={circleRef}
        aria-hidden
        className={cx("absolute inset-0 rounded-full shadow-[0_20px_60px_-20px_rgb(48_59_80/0.35)] will-change-transform", circleClassName)}
        style={{ transform: `scale(${MIN_SCALE})` }}
      />
      <div className="relative z-10 text-center">{children}</div>
    </div>
  );
}
