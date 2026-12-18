"use client";

import { useStepTimer } from "@/hooks/useStepTimer";
import { cx } from "@/lib/cx";
import { formatDuration } from "@/lib/date";
import type { BreathingStep } from "@/lib/routines/types";
import { BreathingCircle } from "../BreathingCircle";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import type { StepComponentProps } from "./types";

export function BreathingStepView({ step, theme, running, reducedMotion, onNext, onBack }: StepComponentProps<BreathingStep>) {
  const durationMs = step.duration * 1000;
  const { elapsed, elapsedRef } = useStepTimer(durationMs, running, onNext);
  const cycle = step.inhale + step.exhale;
  const t = (elapsed / 1000) % cycle;
  const inhaling = t < step.inhale;
  const remaining = (durationMs - elapsed) / 1000;

  return (
    <StepLayout
      footer={
        <StepActions theme={theme} primaryLabel="Continuar" onPrimary={onNext} onBack={onBack} subtle />
      }
    >
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      <div className="mt-8 mb-8">
        <BreathingCircle
          inhale={step.inhale}
          exhale={step.exhale}
          elapsedRef={elapsedRef}
          circleClassName={theme.circle}
          ringClassName={theme.ring}
          reducedMotion={reducedMotion}
        >
          <p aria-live="polite" className="text-2xl font-medium tracking-tight">
            {inhaling ? "Inspira" : "Suelta el aire"}
          </p>
          <p className={cx("mt-1 text-sm", theme.muted)}>
            {inhaling ? `${step.inhale} s` : `${step.exhale} s`}
          </p>
        </BreathingCircle>
      </div>
      <p className={cx("max-w-xs text-[15px] leading-relaxed", theme.muted)}>{step.note}</p>
      <p className={cx("mt-4 text-sm tabular-nums", theme.muted)} aria-label={`Quedan ${Math.ceil(remaining)} segundos`}>
        {running ? formatDuration(remaining) : `En pausa · ${formatDuration(remaining)}`}
      </p>
    </StepLayout>
  );
}
