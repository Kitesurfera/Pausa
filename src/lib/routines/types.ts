import type { SessionKind, TriggerId } from "@/types/domain";

interface BaseStep {
  id: string;
  /** Título corto del paso («Respiración suave»). */
  title: string;
}

/** Respiración guiada con un círculo que se expande y se recoge. */
export interface BreathingStep extends BaseStep {
  type: "breathing";
  inhale: number;
  exhale: number;
  /** Duración total en segundos. */
  duration: number;
  note: string;
}

/** Secuencia de indicaciones temporizadas (relajación, postura…). */
export interface CuesStep extends BaseStep {
  type: "cues";
  intro?: string;
  cues: { text: string; detail?: string; seconds: number }[];
}

/** Anclaje sensorial a tu ritmo, con contadores opcionales. */
export interface GroundingStep extends BaseStep {
  type: "grounding";
  intro: string;
  prompts: { count: number; text: string; sense: "see" | "hear" | "feel" }[];
}

/** Una pregunta de reflexión con respuesta opcional. */
export interface ReflectionStep extends BaseStep {
  type: "reflection";
  promptId: string;
  question: string;
  hint?: string;
  placeholder?: string;
}

/** Pequeño diario con varias preguntas. */
export interface JournalStep extends BaseStep {
  type: "journal";
  intro?: string;
  prompts: { id: string; label: string; placeholder?: string }[];
}

/** Mensaje de acompañamiento. */
export interface MessageStep extends BaseStep {
  type: "message";
  lines: string[];
  /** Si se indica, avanza solo tras estos segundos. */
  seconds?: number;
}

/** Reflexión del modo SOS: qué estaba ocurriendo. */
export interface TriggerStep extends BaseStep {
  type: "trigger";
  question: string;
  options: { id: TriggerId; label: string }[];
}

export type RoutineStep =
  | BreathingStep
  | CuesStep
  | GroundingStep
  | ReflectionStep
  | JournalStep
  | MessageStep
  | TriggerStep;

export type RoutineTheme = "morning" | "afternoon" | "night" | "sos";

export interface RoutineDefinition {
  id: SessionKind;
  /** «Mañana», «Tarde», «Noche». */
  moment: string;
  /** «Despertar sin prisa». */
  title: string;
  description: string;
  objective: string;
  durationMinutes: number;
  theme: RoutineTheme;
  steps: RoutineStep[];
  closing: { title: string; body: string };
}

/** Segundos estimados de un paso (los pasos a tu ritmo usan una estimación). */
export function estimatedStepSeconds(step: RoutineStep): number | null {
  switch (step.type) {
    case "breathing":
      return step.duration;
    case "cues":
      return step.cues.reduce((acc, cue) => acc + cue.seconds, 0);
    case "message":
      return step.seconds ?? null;
    default:
      return null;
  }
}

export function isTimedStep(step: RoutineStep): boolean {
  return estimatedStepSeconds(step) !== null;
}
