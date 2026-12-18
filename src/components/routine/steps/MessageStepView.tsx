"use client";

import type { ReactNode } from "react";
import type { MessageStep } from "@/lib/routines/types";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import type { StepComponentProps } from "./types";

export function MessageStepView({
  step,
  theme,
  onNext,
  onBack,
  aside,
}: StepComponentProps<MessageStep> & { aside?: ReactNode }) {
  return (
    <StepLayout footer={<StepActions theme={theme} primaryLabel="Continuar" onPrimary={onNext} onBack={onBack} />}>
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      <div className="mt-8 space-y-4">
        {step.lines.map((line, i) => (
          <p
            key={line}
            className="animate-fade-up text-[28px] leading-snug font-semibold tracking-tight"
            style={{ animationDelay: `${i * 700}ms` }}
          >
            {line}
          </p>
        ))}
      </div>
      {aside && <div className="mt-10 w-full animate-fade-in text-left [animation-delay:1.6s]">{aside}</div>}
    </StepLayout>
  );
}
