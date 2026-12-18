"use client";

import { useState } from "react";
import { ChipGroup } from "@/components/ui/Chip";
import { cx } from "@/lib/cx";
import type { TriggerStep } from "@/lib/routines/types";
import type { TriggerId } from "@/types/domain";
import { StepActions, StepEyebrow, StepLayout } from "../StepLayout";
import { ThemedTextArea } from "./TextField";
import type { StepComponentProps } from "./types";

interface Props extends StepComponentProps<TriggerStep> {
  initialTriggers: TriggerId[];
  initialNote: string;
  onChange: (triggers: TriggerId[], note: string) => void;
}

export function TriggerStepView({ step, theme, onNext, onBack, initialTriggers, initialNote, onChange }: Props) {
  const [triggers, setTriggers] = useState<TriggerId[]>(initialTriggers);
  const [note, setNote] = useState(initialNote);

  return (
    <StepLayout
      align="start"
      footer={
        <StepActions
          theme={theme}
          primaryLabel="Continuar"
          onPrimary={() => {
            onChange(triggers, note);
            onNext();
          }}
          secondary={{
            label: "Prefiero no responder",
            onClick: () => {
              onChange([], "");
              onNext();
            },
          }}
          onBack={
            onBack
              ? () => {
                  onChange(triggers, note);
                  onBack();
                }
              : undefined
          }
        />
      }
    >
      <StepEyebrow theme={theme}>{step.title}</StepEyebrow>
      <h2 className="mt-3 text-[26px] leading-tight font-semibold tracking-tight">{step.question}</h2>
      <p className={cx("mt-3 text-[15px]", theme.muted)}>
        Reconocerlo ayuda a entenderte, sin juzgarte. Puedes elegir varias.
      </p>
      <div className="mt-6">
        <ChipGroup
          label="Qué estaba ocurriendo"
          options={step.options}
          value={triggers}
          onChange={setTriggers}
          tone={theme.chipTone}
        />
      </div>
      <label htmlFor="sos-nota" className="mt-8 block text-[15px] font-medium">
        Si quieres, añade una nota
      </label>
      <ThemedTextArea
        id="sos-nota"
        fieldClass={theme.field}
        className="mt-3"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Lo que estaba pasando…"
      />
    </StepLayout>
  );
}
