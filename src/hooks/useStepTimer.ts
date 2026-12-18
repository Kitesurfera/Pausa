"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * Temporizador basado en requestAnimationFrame con pausa.
 * Si la app pasa a segundo plano el tiempo no avanza (no se pierde la pausa).
 * `elapsedRef` se actualiza en cada fotograma (para animaciones);
 * `elapsed` se actualiza unas 5 veces por segundo (para texto).
 */
export function useStepTimer(durationMs: number, running: boolean, onDone: () => void) {
  const elapsedRef = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const handleDone = useEffectEvent(onDone);

  useEffect(() => {
    if (!running || elapsedRef.current >= durationMs) return;
    let frame = 0;
    let last = performance.now();
    let lastEmit = 0;

    const tick = (now: number) => {
      const delta = Math.min(now - last, 250);
      last = now;
      elapsedRef.current = Math.min(durationMs, elapsedRef.current + delta);
      const finished = elapsedRef.current >= durationMs;
      if (finished || now - lastEmit >= 200) {
        lastEmit = now;
        setElapsed(elapsedRef.current);
      }
      if (finished) {
        handleDone();
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, durationMs]);

  return { elapsed, elapsedRef };
}
