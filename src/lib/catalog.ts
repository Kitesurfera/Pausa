import type { EmotionId, SensationId, TriggerId } from "@/types/domain";

export interface Option<T extends string> {
  id: T;
  label: string;
}

export const EMOTIONS: Option<EmotionId>[] = [
  { id: "tranquila", label: "Tranquila" },
  { id: "bien", label: "Bien" },
  { id: "preocupada", label: "Preocupada" },
  { id: "estresada", label: "Estresada" },
  { id: "saturada", label: "Saturada" },
  { id: "cansada", label: "Cansada" },
  { id: "triste", label: "Triste" },
  { id: "irritable", label: "Irritable" },
  { id: "desmotivada", label: "Desmotivada" },
];

export const SENSATIONS: Option<SensationId>[] = [
  { id: "presion-pecho", label: "Presión en el pecho" },
  { id: "tension-muscular", label: "Tensión muscular" },
  { id: "palpitaciones", label: "Palpitaciones" },
  { id: "respiracion-superficial", label: "Respiración superficial" },
  { id: "nudo-estomago", label: "Nudo en el estómago" },
  { id: "dolor-cabeza", label: "Dolor de cabeza" },
  { id: "cansancio", label: "Cansancio" },
  { id: "ninguna", label: "Ninguna" },
];

export const TRIGGERS: Option<TriggerId>[] = [
  { id: "trabajo", label: "Trabajo" },
  { id: "familia", label: "Familia" },
  { id: "relaciones", label: "Relaciones" },
  { id: "futuro", label: "Futuro" },
  { id: "responsabilidades", label: "Responsabilidades" },
  { id: "exigencia", label: "Exigencia personal" },
  { id: "incertidumbre", label: "Incertidumbre" },
  { id: "otros", label: "Otros" },
];

/** Categorías que ofrece el modo «Necesito parar» (mismos identificadores, etiquetas propias). */
export const SOS_TRIGGERS: Option<TriggerId>[] = [
  { id: "trabajo", label: "Trabajo" },
  { id: "responsabilidades", label: "Responsabilidades" },
  { id: "incertidumbre", label: "Incertidumbre" },
  { id: "relaciones", label: "Relaciones personales" },
  { id: "exigencia", label: "Exigencia personal" },
  { id: "futuro", label: "Preocupaciones sobre el futuro" },
  { id: "otros", label: "Otros" },
];

const labelMap = <T extends string>(options: Option<T>[]) =>
  Object.fromEntries(options.map((o) => [o.id, o.label])) as Record<T, string>;

export const EMOTION_LABELS = labelMap(EMOTIONS);
export const SENSATION_LABELS = labelMap(SENSATIONS);
export const TRIGGER_LABELS = labelMap(TRIGGERS);

export const EMOTION_IDS = EMOTIONS.map((o) => o.id);
export const SENSATION_IDS = SENSATIONS.map((o) => o.id);
export const TRIGGER_IDS = TRIGGERS.map((o) => o.id);

export function anxietyDescriptor(level: number): string {
  if (level <= 1) return "Muy tranquila";
  if (level <= 3) return "Bastante tranquila";
  if (level <= 5) return "Algo de inquietud";
  if (level <= 7) return "Bastante ansiedad";
  if (level <= 9) return "Mucha ansiedad";
  return "Ansiedad muy intensa";
}
