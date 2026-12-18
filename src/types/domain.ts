/** Tipos del dominio de PAUSA. Compartidos entre cliente, almacenamiento y servidor. */

export type RoutineId = "manana" | "tarde" | "noche";
export type SessionKind = RoutineId | "sos";

/** Día de la semana tal y como lo devuelve Date#getDay (0 = domingo). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type EmotionId =
  | "tranquila"
  | "preocupada"
  | "estresada"
  | "triste"
  | "irritable"
  | "saturada"
  | "cansada"
  | "desmotivada"
  | "bien";

export type SensationId =
  | "presion-pecho"
  | "tension-muscular"
  | "palpitaciones"
  | "respiracion-superficial"
  | "nudo-estomago"
  | "dolor-cabeza"
  | "cansancio"
  | "ninguna";

export type TriggerId =
  | "trabajo"
  | "familia"
  | "relaciones"
  | "futuro"
  | "responsabilidades"
  | "exigencia"
  | "incertidumbre"
  | "otros";

/** Registro emocional. Las sensaciones físicas son autoinformes, nunca diagnósticos. */
export interface MoodEntry {
  id: string;
  /** ISO 8601 (UTC). */
  createdAt: string;
  /** 0 = muy tranquila · 10 = ansiedad muy intensa. */
  anxiety: number;
  emotions: EmotionId[];
  sensations: SensationId[];
  triggers: TriggerId[];
  note?: string;
}

export interface SessionAnswer {
  promptId: string;
  prompt: string;
  answer: string;
}

/** Una pausa realizada (rutina guiada o modo «Necesito parar»). */
export interface RoutineSession {
  id: string;
  kind: SessionKind;
  /** ISO 8601 (UTC). */
  startedAt: string;
  /** ISO 8601 (UTC). */
  endedAt: string;
  /** false si se terminó antes de tiempo (se guardó solo lo escrito). */
  completed: boolean;
  durationSec: number;
  answers: SessionAnswer[];
  /** Solo en el modo «Necesito parar». */
  triggers?: TriggerId[];
  note?: string;
}
