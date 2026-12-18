"use client";

import { Ear, Eye, Hand } from "lucide-react";
import { useState } from "react";
import { cx } from "@/lib/cx";
import type { GroundingStep } from "@/lib/routines/types";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import type { StepComponentProps } from "./types";

const SENSE_ICON = { see: Eye, hear: Ear, feel: Hand };

export function GroundingStepView({ step, theme, onNext, onBack }: StepComponentProps<GroundingStep>) {
  const [current, setCurrent] = useState(0);
  const [marks, setMarks] = useState<number[]>(() => step.prompts.map(() => 0));
  const prompt = step.prompts[current];
  const Icon = SENSE_ICON[prompt.sense];
  const isLast = current === step.prompts.length - 1;

  const toggleMark = (i: number) => {
    setMarks((prev) => prev.map((value, idx) => (idx === current ? (i < value ? i : i + 1) : value)));
  };

  return (
    <StepLayout
      footer={
        <StepActions
          theme={theme}
          primaryLabel={isLast ? "Continuar" : "Siguiente"}
          onPrimary={() => (isLast ? onNext() : setCurrent((c) => c + 1))}
          onBack={current > 0 ? () => setCurrent((c) => c - 1) : onBack}
        />
      }
    >
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      <p className={cx("mt-2 max-w-xs text-[15px] leading-relaxed", theme.muted)}>{step.intro}</p>

      <div key={current} className="mt-10 flex animate-fade-up flex-col items-center">
        <div className={cx("grid size-20 place-items-center rounded-full", theme.circle)}>
          <Icon aria-hidden className="size-8" strokeWidth={1.6} />
        </div>
        <p className="mt-6 text-[26px] leading-snug font-semibold tracking-tight">
          {prompt.count === 1 ? "Una" : prompt.count === 2 ? "Dos" : "Tres"} {prompt.text}
        </p>
        <p className={cx("mt-2 text-[15px]", theme.muted)}>Tómate el tiempo que necesites.</p>

        <div className="mt-8 flex gap-4" role="group" aria-label="Marcar a medida que las encuentras">
          {Array.from({ length: prompt.count }, (_, i) => {
            const on = i < marks[current];
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                aria-label={`Marcar ${i + 1} de ${prompt.count}`}
                onClick={() => toggleMark(i)}
                className={cx(
                  "size-12 rounded-full border-2 transition-all duration-300",
                  on ? cx(theme.dotOn, "scale-100") : cx(theme.dotOff, "scale-90"),
                )}
              />
            );
          })}
        </div>
      </div>

      <p className={cx("mt-8 text-sm", theme.muted)}>
        {current + 1} de {step.prompts.length}
      </p>
    </StepLayout>
  );
}
