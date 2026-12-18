"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import type { JournalStep } from "@/lib/routines/types";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import { ThemedTextArea } from "./TextField";
import type { StepComponentProps } from "./types";

interface Props extends StepComponentProps<JournalStep> {
  initialValues: Record<string, string>;
  onAnswer: (promptId: string, prompt: string, value: string) => void;
}

/** Diario breve: una pregunta por pantalla para escribir con calma. */
export function JournalStepView({ step, theme, onNext, onBack, initialValues, onAnswer }: Props) {
  const [current, setCurrent] = useState(0);
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const prompt = step.prompts[current];
  const isLast = current === step.prompts.length - 1;
  const value = values[prompt.id] ?? "";

  const save = () => onAnswer(prompt.id, prompt.label, value);

  return (
    <StepLayout
      align="start"
      footer={
        <StepActions
          theme={theme}
          primaryLabel={isLast ? "Continuar" : "Siguiente"}
          onPrimary={() => {
            save();
            if (isLast) onNext();
            else setCurrent((c) => c + 1);
          }}
          onBack={
            current > 0
              ? () => {
                  save();
                  setCurrent((c) => c - 1);
                }
              : onBack
                ? () => {
                    save();
                    onBack();
                  }
                : undefined
          }
        />
      }
    >
      <div className="flex items-center justify-between">
        <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
        <p className={cx("text-sm tabular-nums", theme.muted)}>
          {current + 1} de {step.prompts.length}
        </p>
      </div>
      {current === 0 && step.intro && <p className={cx("mt-3 text-[15px]", theme.muted)}>{step.intro}</p>}

      <div key={prompt.id} className="animate-fade-up">
        <label htmlFor={`diario-${prompt.id}`} className="mt-6 block text-[28px] leading-tight font-semibold tracking-tight">
          {prompt.label}
        </label>
        <ThemedTextArea
          id={`diario-${prompt.id}`}
          fieldClass={theme.field}
          className="mt-6"
          rows={5}
          value={value}
          onChange={(e) => setValues((prev) => ({ ...prev, [prompt.id]: e.target.value }))}
          placeholder="Escribe aquí, si te apetece…"
        />
      </div>
      <p className={cx("mt-3 text-sm", theme.muted)}>Puedes dejarlo en blanco y seguir.</p>
    </StepLayout>
  );
}
