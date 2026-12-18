"use client";

import { useStepTimer } from "@/hooks/useStepTimer";
import { cx } from "@/lib/cx";
import { formatDuration } from "@/lib/date";
import type { CuesStep } from "@/lib/routines/types";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import type { StepComponentProps } from "./types";

export function CuesStepView({ step, theme, running, onNext, onBack }: StepComponentProps<CuesStep>) {
  const totalMs = step.cues.reduce((acc, cue) => acc + cue.seconds * 1000, 0);
  const { elapsed } = useStepTimer(totalMs, running, onNext);

  let index = 0;
  let acc = 0;
  for (let i = 0; i < step.cues.length; i++) {
    acc += step.cues[i].seconds * 1000;
    index = i;
    if (elapsed < acc) break;
  }
  const cue = step.cues[index];
  const remaining = (totalMs - elapsed) / 1000;

  return (
    <StepLayout
      footer={<StepActions theme={theme} primaryLabel="Continuar" onPrimary={onNext} onBack={onBack} subtle />}
    >
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      {step.intro && <p className={cx("mt-2 text-[15px]", theme.muted)}>{step.intro}</p>}

      <div className="relative mt-10 mb-10 grid size-[min(64vw,15rem)] place-items-center">
        <div aria-hidden className={cx("absolute inset-0 animate-soft-pulse rounded-full", theme.circle)} />
        <div aria-hidden className={cx("absolute inset-[12%] rounded-full border", theme.ring)} />
      </div>

      <div key={index} className="min-h-28 animate-fade-up px-2" aria-live="polite">
        <p className="text-[26px] leading-snug font-semibold tracking-tight">{cue.text}</p>
        {cue.detail && <p className={cx("mt-2 text-base leading-relaxed", theme.muted)}>{cue.detail}</p>}
      </div>

      <div className="mt-6 flex items-center gap-2" aria-hidden>
        {step.cues.map((_, i) => (
          <span
            key={i}
            className={cx(
              "h-1.5 rounded-full transition-all duration-500",
              i === index ? `w-6 ${theme.bar}` : i < index ? `w-1.5 ${theme.bar}` : `w-1.5 ${theme.track}`,
            )}
          />
        ))}
      </div>
      <p className={cx("mt-4 text-sm tabular-nums", theme.muted)}>
        {running ? formatDuration(remaining) : `En pausa · ${formatDuration(remaining)}`}
      </p>
    </StepLayout>
  );
}
