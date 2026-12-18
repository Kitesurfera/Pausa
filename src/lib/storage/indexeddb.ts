import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { MoodEntry, RoutineSession } from "@/types/domain";
import { emitDataChange } from "./events";
import type { DataSnapshot, DateRange, PausaRepository } from "./repository";

interface PausaDB extends DBSchema {
  moods: {
    key: string;
    value: MoodEntry;
    indexes: { "by-createdAt": string };
  };
  sessions: {
    key: string;
    value: RoutineSession;
    indexes: { "by-endedAt": string };
  };
}

const DB_NAME = "pausa";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PausaDB>> | null = null;

function getDb(): Promise<IDBPDatabase<PausaDB>> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Este navegador no permite guardar datos localmente."));
  }
  if (!dbPromise) {
    dbPromise = openDB<PausaDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("moods")) {
          const moods = db.createObjectStore("moods", { keyPath: "id" });
          moods.createIndex("by-createdAt", "createdAt");
        }
        if (!db.objectStoreNames.contains("sessions")) {
          const sessions = db.createObjectStore("sessions", { keyPath: "id" });
          sessions.createIndex("by-endedAt", "endedAt");
        }
      },
      blocking() {
        // Otra pestaña necesita actualizar el esquema: cerramos para no bloquearla.
        dbPromise?.then((db) => db.close());
        dbPromise = null;
      },
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

function toKeyRange(range?: DateRange): IDBKeyRange | undefined {
  const from = range?.from?.toISOString();
  const to = range?.to?.toISOString();
  if (from && to) return IDBKeyRange.bound(from, to);
  if (from) return IDBKeyRange.lowerBound(from);
  if (to) return IDBKeyRange.upperBound(to);
  return undefined;
}

export const indexedDbRepository: PausaRepository = {
  async addMood(entry) {
    const db = await getDb();
    await db.put("moods", entry);
    emitDataChange("moods");
  },

  async listMoods(range) {
    const db = await getDb();
    return db.getAllFromIndex("moods", "by-createdAt", toKeyRange(range));
  },

  async deleteMood(id) {
    const db = await getDb();
    await db.delete("moods", id);
    emitDataChange("moods");
  },

  async addSession(session) {
    const db = await getDb();
    await db.put("sessions", session);
    emitDataChange("sessions");
  },

  async listSessions(range) {
    const db = await getDb();
    return db.getAllFromIndex("sessions", "by-endedAt", toKeyRange(range));
  },

  async deleteSession(id) {
    const db = await getDb();
    await db.delete("sessions", id);
    emitDataChange("sessions");
  },

  async exportAll(): Promise<DataSnapshot> {
    const db = await getDb();
    const [moods, sessions] = await Promise.all([db.getAll("moods"), db.getAll("sessions")]);
    return { moods, sessions };
  },

  async importAll(data) {
    const db = await getDb();
    const tx = db.transaction(["moods", "sessions"], "readwrite");
    await Promise.all([
      ...data.moods.map((m) => tx.objectStore("moods").put(m)),
      ...data.sessions.map((s) => tx.objectStore("sessions").put(s)),
      tx.done,
    ]);
    emitDataChange("moods");
    emitDataChange("sessions");
    return { moods: data.moods.length, sessions: data.sessions.length };
  },

  async clearAll() {
    const db = await getDb();
    const tx = db.transaction(["moods", "sessions"], "readwrite");
    await Promise.all([tx.objectStore("moods").clear(), tx.objectStore("sessions").clear(), tx.done]);
    emitDataChange("moods");
    emitDataChange("sessions");
  },
};
