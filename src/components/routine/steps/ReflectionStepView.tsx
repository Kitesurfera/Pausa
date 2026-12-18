"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import type { ReflectionStep } from "@/lib/routines/types";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import { ThemedTextArea } from "./TextField";
import type { StepComponentProps } from "./types";

interface Props extends StepComponentProps<ReflectionStep> {
  initialValue: string;
  onAnswer: (promptId: string, prompt: string, value: string) => void;
}

export function ReflectionStepView({ step, theme, onNext, onBack, initialValue, onAnswer }: Props) {
  const [value, setValue] = useState(initialValue);
  const save = () => onAnswer(step.promptId, step.question, value);

  return (
    <StepLayout
      align="start"
      footer={
        <StepActions
          theme={theme}
          primaryLabel="Continuar"
          onPrimary={() => {
            save();
            onNext();
          }}
          onBack={
            onBack
              ? () => {
                  save();
                  onBack();
                }
              : undefined
          }
        />
      }
    >
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      <h2 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight text-inherit">{step.question}</h2>
      {step.hint && <p className={cx("mt-3 text-[15px]", theme.muted)}>{step.hint}</p>}
      <label htmlFor={`reflexion-${step.id}`} className="sr-only">
        {step.question}
      </label>
      <ThemedTextArea
        id={`reflexion-${step.id}`}
        fieldClass={theme.field}
        className="mt-6"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={step.placeholder}
      />
      <p className={cx("mt-3 text-sm", theme.muted)}>Es opcional. Se guarda solo en este dispositivo.</p>
    </StepLayout>
  );
}
