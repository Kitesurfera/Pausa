import { sanitizeSettings, type Settings } from "@/lib/settings/schema";
import type { MoodEntry, RoutineSession } from "@/types/domain";
import { getRepository } from "./index";
import type { DataSnapshot } from "./repository";
import { sanitizeMood, sanitizeSession } from "./validation";

export const BACKUP_FORMAT = 1;

export interface BackupFile {
  app: "PAUSA";
  format: typeof BACKUP_FORMAT;
  exportedAt: string;
  notice: string;
  settings: Settings;
  moods: MoodEntry[];
  sessions: RoutineSession[];
}

export async function createBackup(settings: Settings): Promise<BackupFile> {
  const data = await getRepository().exportAll();
  return {
    app: "PAUSA",
    format: BACKUP_FORMAT,
    exportedAt: new Date().toISOString(),
    notice: "Contiene datos personales y emocionales. Guárdalo en un lugar seguro.",
    settings,
    moods: data.moods,
    sessions: data.sessions,
  };
}

export function backupFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `pausa-datos-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

/** Descarga el archivo; en móvil usa el menú Compartir si está disponible (permite «Guardar en Archivos»). */
export async function deliverBackup(backup: BackupFile): Promise<"shared" | "downloaded" | "cancelled"> {
  const name = backupFileName(new Date(backup.exportedAt));
  const json = JSON.stringify(backup, null, 2);
  const file = new File([json], name, { type: "application/json" });
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (coarse && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Mis datos de PAUSA" });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // Si compartir falla, se intenta la descarga normal.
    }
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}

export interface ParsedBackup {
  settings: Settings | null;
  data: DataSnapshot;
  skipped: number;
}

/** Valida un archivo exportado por PAUSA. Lanza un error legible si no lo es. */
export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  if (!raw || typeof raw !== "object" || (raw as Record<string, unknown>).app !== "PAUSA") {
    throw new Error("Este archivo no parece una copia de PAUSA.");
  }
  const r = raw as Record<string, unknown>;
  if (r.format !== BACKUP_FORMAT) throw new Error("La versión de la copia no es compatible.");

  const moodsIn = Array.isArray(r.moods) ? r.moods : [];
  const sessionsIn = Array.isArray(r.sessions) ? r.sessions : [];
  const moods = moodsIn.map(sanitizeMood).filter((m): m is MoodEntry => m !== null);
  const sessions = sessionsIn.map(sanitizeSession).filter((s): s is RoutineSession => s !== null);

  return {
    settings: r.settings ? sanitizeSettings(r.settings) : null,
    data: { moods, sessions },
    skipped: moodsIn.length - moods.length + (sessionsIn.length - sessions.length),
  };
}
