import { SOS_TRIGGERS } from "@/lib/catalog";
import type { RoutineId, SessionKind } from "@/types/domain";
import type { RoutineDefinition } from "./types";

const morning: RoutineDefinition = {
  id: "manana",
  moment: "Mañana",
  title: "Despertar sin prisa",
  description: "Respira, suelta el cuerpo y elige qué necesitas hoy.",
  objective: "Comenzar el día reduciendo la activación.",
  durationMinutes: 2,
  theme: "morning",
  steps: [
    {
      id: "respiracion",
      type: "breathing",
      title: "Respiración suave",
      inhale: 3,
      exhale: 5,
      duration: 60,
      note: "Inspira cómodamente y suelta el aire despacio. Sin forzar ni retener.",
    },
    {
      id: "relajacion",
      type: "cues",
      title: "Relajación",
      intro: "Recorre tu cuerpo con calma.",
      cues: [
        { text: "Relaja la mandíbula", detail: "Deja un pequeño espacio entre los dientes.", seconds: 10 },
        { text: "Suelta los hombros", detail: "Deja que bajen, lejos de las orejas.", seconds: 10 },
        { text: "Relaja el abdomen", detail: "No hace falta sostener nada ahora.", seconds: 10 },
      ],
    },
    {
      id: "reflexion",
      type: "reflection",
      title: "Para hoy",
      promptId: "manana-necesito",
      question: "¿Qué necesito hoy para estar un poquito mejor?",
      hint: "Puedes escribirlo o solo pensarlo.",
      placeholder: "Por ejemplo: ir más despacio, pedir ayuda, salir a caminar…",
    },
  ],
  closing: {
    title: "Un buen comienzo",
    body: "Llévate esta calma contigo. El día puede ir a tu ritmo.",
  },
};

const afternoon: RoutineDefinition = {
  id: "tarde",
  moment: "Tarde",
  title: "Salir del piloto automático",
  description: "Vuelve al cuerpo y al momento presente.",
  objective: "Salir del piloto automático.",
  durationMinutes: 3,
  theme: "afternoon",
  steps: [
    {
      id: "cuerpo",
      type: "cues",
      title: "Conexión corporal",
      intro: "Para un momento lo que estés haciendo.",
      cues: [
        { text: "Apoya los pies en el suelo", detail: "Siente su peso.", seconds: 10 },
        { text: "Nota el contacto con la superficie", detail: "La silla, el suelo, lo que te sostiene.", seconds: 10 },
        { text: "Relaja hombros y mandíbula", detail: "Suelta un poco de tensión.", seconds: 10 },
      ],
    },
    {
      id: "respiracion",
      type: "breathing",
      title: "Respiración",
      inhale: 4,
      exhale: 5,
      duration: 60,
      note: "Inspiración cómoda, espiración un poco más larga. Sin forzar.",
    },
    {
      id: "anclaje",
      type: "grounding",
      title: "Anclaje sensorial",
      intro: "Mira a tu alrededor sin prisa. Toca cada punto si te ayuda a contar.",
      prompts: [
        { count: 3, text: "cosas que ves", sense: "see" },
        { count: 2, text: "sonidos que escuchas", sense: "hear" },
        { count: 1, text: "sensación física neutra o agradable", sense: "feel" },
      ],
    },
    {
      id: "reflexion",
      type: "reflection",
      title: "Soltar",
      promptId: "tarde-dejar",
      question: "¿Qué puedo dejar para más tarde?",
      hint: "No todo tiene que ser ahora.",
      placeholder: "Algo que puede esperar…",
    },
  ],
  closing: {
    title: "Has vuelto al presente",
    body: "No tienes que llegar a todo. Sigue a tu ritmo.",
  },
};

const night: RoutineDefinition = {
  id: "noche",
  moment: "Noche",
  title: "Desconectar",
  description: "Descarga preocupaciones y deja que el día se cierre.",
  objective: "Descargar preocupaciones y facilitar la desconexión.",
  durationMinutes: 5,
  theme: "night",
  steps: [
    {
      id: "diario",
      type: "journal",
      title: "Tu diario",
      intro: "Escribe lo que te salga. Unas pocas palabras son suficientes.",
      prompts: [
        { id: "noche-preocupado", label: "Hoy me ha preocupado…" },
        { id: "noche-manana", label: "Mañana puedo ocuparme de…" },
        { id: "noche-dejar", label: "Ahora mismo puedo permitirme dejar…" },
        { id: "noche-bien", label: "Algo que he hecho bien hoy es…" },
      ],
    },
    {
      id: "relajacion",
      type: "cues",
      title: "Relajación",
      intro: "Deja que el cuerpo empiece a descansar.",
      cues: [
        { text: "Suelta la mandíbula", detail: "Los labios pueden separarse un poco.", seconds: 15 },
        { text: "Relaja los hombros", detail: "Deja que pesen.", seconds: 15 },
        { text: "Respira de manera tranquila", detail: "Sin cambiar nada, solo observa.", seconds: 20 },
        {
          text: "Deja que los pensamientos estén",
          detail: "No hace falta resolverlos todos esta noche.",
          seconds: 20,
        },
      ],
    },
    {
      id: "respiracion",
      type: "breathing",
      title: "Respiración tranquila",
      inhale: 4,
      exhale: 6,
      duration: 60,
      note: "Sigue el círculo si te ayuda. Si no, respira a tu manera.",
    },
  ],
  closing: {
    title: "El día puede terminar aquí",
    body: "Lo que queda pendiente puede esperar a mañana. Descansa.",
  },
};

const sos: RoutineDefinition = {
  id: "sos",
  moment: "Ahora",
  title: "Necesito parar",
  description: "Una guía breve para bajar el ritmo cuando todo se acelera.",
  objective: "Parar unos minutos y volver al cuerpo.",
  durationMinutes: 3,
  theme: "sos",
  steps: [
    {
      id: "parar",
      type: "message",
      title: "Parar",
      lines: [
        "Ahora mismo no tienes que solucionar nada.",
        "Vamos a dedicar unos minutos a estar aquí.",
      ],
    },
    {
      id: "posicion",
      type: "cues",
      title: "Posición",
      cues: [
        { text: "Siéntate si es posible", detail: "O apóyate en algo estable.", seconds: 8 },
        { text: "Apoya los pies", detail: "Siente el suelo debajo.", seconds: 8 },
        { text: "Relaja los hombros", detail: "Déjalos caer un poco.", seconds: 8 },
        { text: "Afloja la mandíbula", detail: "Suelta los dientes.", seconds: 8 },
      ],
    },
    {
      id: "respiracion",
      type: "breathing",
      title: "Respiración",
      inhale: 3,
      exhale: 5,
      duration: 60,
      note: "Inspiración natural, espiración lenta y suave. Nunca fuerces ni aguantes el aire.",
    },
    {
      id: "anclaje",
      type: "grounding",
      title: "Anclaje",
      intro: "Vuelve a lo que te rodea, poco a poco.",
      prompts: [
        { count: 3, text: "cosas que puedes ver", sense: "see" },
        { count: 2, text: "sonidos que puedes oír", sense: "hear" },
        { count: 1, text: "punto de apoyo de tu cuerpo", sense: "feel" },
      ],
    },
    {
      id: "reflexion",
      type: "trigger",
      title: "Reflexión",
      question: "¿Qué estaba ocurriendo justo antes de sentirme así?",
      options: SOS_TRIGGERS,
    },
  ],
  closing: {
    title: "Has parado",
    body: "Has hecho algo importante por ti. Puedes volver a empezar poco a poco.",
  },
};

export const ROUTINES: Record<SessionKind, RoutineDefinition> = {
  manana: morning,
  tarde: afternoon,
  noche: night,
  sos,
};

export const DAILY_ROUTINE_IDS: RoutineId[] = ["manana", "tarde", "noche"];

export function isRoutineId(value: string): value is RoutineId {
  return (DAILY_ROUTINE_IDS as string[]).includes(value);
}

export function getRoutine(id: SessionKind): RoutineDefinition {
  return ROUTINES[id];
}

/** Ruta del reproductor de cada pausa. */
export function routineHref(id: SessionKind): string {
  return id === "sos" ? "/parar" : `/rutinas/${id}`;
}
