import type { RoutineId } from "@/types/domain";

/**
 * Mensajes de los recordatorios. Se comparten entre cliente y servidor:
 * el dispositivo solo envía el identificador del mensaje elegido, nunca texto libre.
 */
export interface ReminderMessage {
  id: string;
  text: string;
}

export const REMINDER_TITLES: Record<RoutineId, string> = {
  manana: "Pausa matinal",
  tarde: "Pausa de tarde",
  noche: "Cierre del día",
};

export const REMINDER_MESSAGES: Record<RoutineId, ReminderMessage[]> = {
  manana: [
    { id: "manana-1", text: "Buenos días. Antes de empezar, regálate dos minutos." },
    { id: "manana-2", text: "Empieza el día sin prisa. Dos minutos solo para ti." },
    { id: "manana-3", text: "Un respiro antes de arrancar. Hay tiempo." },
  ],
  tarde: [
    { id: "tarde-1", text: "Una pequeña pausa. No tienes que llegar a todo." },
    { id: "tarde-2", text: "Sal un momento del piloto automático." },
    { id: "tarde-3", text: "Tres minutos para volver a ti." },
  ],
  noche: [
    { id: "noche-1", text: "Es momento de dejar algunas cosas para mañana." },
    { id: "noche-2", text: "El día puede terminar aunque no esté todo hecho." },
    { id: "noche-3", text: "Cierra el día con calma. Lo demás puede esperar." },
  ],
};

/** Texto usado cuando se activan las notificaciones discretas. */
export const DISCREET_REMINDER = {
  title: "PAUSA",
  text: "Es un buen momento para una pausa.",
};

export function defaultMessageId(routine: RoutineId): string {
  return REMINDER_MESSAGES[routine][0].id;
}

export function getReminderMessage(routine: RoutineId, messageId: string): ReminderMessage {
  const list = REMINDER_MESSAGES[routine];
  return list.find((m) => m.id === messageId) ?? list[0];
}

export function isValidMessageId(routine: RoutineId, messageId: string): boolean {
  return REMINDER_MESSAGES[routine].some((m) => m.id === messageId);
}

export interface ReminderNotification {
  title: string;
  body: string;
  /** Ruta que se abre al tocar el aviso. */
  url: string;
  tag: string;
}

/** Texto de un recordatorio tal y como se mostrará en el dispositivo. */
export function buildReminderNotification(
  routine: RoutineId,
  messageId: string,
  discreet: boolean,
): ReminderNotification {
  const url = `/rutinas/${routine}`;
  const tag = `pausa-${routine}`;
  if (discreet) return { title: DISCREET_REMINDER.title, body: DISCREET_REMINDER.text, url, tag };
  return { title: REMINDER_TITLES[routine], body: getReminderMessage(routine, messageId).text, url, tag };
}
