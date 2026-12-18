import type { MoodEntry, RoutineSession } from "@/types/domain";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface DataSnapshot {
  moods: MoodEntry[];
  sessions: RoutineSession[];
}

/**
 * Contrato de persistencia. Hoy lo implementa IndexedDB (todo en el dispositivo).
 * Una futura sincronización voluntaria (p. ej. Supabase con autenticación y RLS)
 * solo tendría que implementar esta misma interfaz.
 */
export interface PausaRepository {
  addMood(entry: MoodEntry): Promise<void>;
  listMoods(range?: DateRange): Promise<MoodEntry[]>;
  deleteMood(id: string): Promise<void>;

  addSession(session: RoutineSession): Promise<void>;
  listSessions(range?: DateRange): Promise<RoutineSession[]>;
  deleteSession(id: string): Promise<void>;

  exportAll(): Promise<DataSnapshot>;
  /** Añade o reemplaza por id. Devuelve cuántos elementos se guardaron. */
  importAll(data: DataSnapshot): Promise<{ moods: number; sessions: number }>;
  clearAll(): Promise<void>;
}

export type DataStoreName = "moods" | "sessions";
