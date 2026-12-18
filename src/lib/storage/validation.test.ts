import { describe, expect, it } from "vitest";
import { sanitizeMood, sanitizeSession } from "./validation";

describe("sanitizeMood", () => {
  it("acepta un registro válido y descarta valores desconocidos", () => {
    const mood = sanitizeMood({
      id: "a",
      createdAt: "2026-12-18T10:00:00.000Z",
      anxiety: 12,
      emotions: ["bien", "inventada", "bien"],
      sensations: ["cansancio"],
      triggers: ["trabajo", 3],
      note: "  hola  ",
    });
    expect(mood).toEqual({
      id: "a",
      createdAt: "2026-12-18T10:00:00.000Z",
      anxiety: 10,
      emotions: ["bien"],
      sensations: ["cansancio"],
      triggers: ["trabajo"],
      note: "hola",
    });
  });

  it("rechaza registros sin fecha o sin id", () => {
    expect(sanitizeMood({ id: "a", anxiety: 3 })).toBeNull();
    expect(sanitizeMood({ createdAt: "2026-12-18T10:00:00Z", anxiety: 3 })).toBeNull();
    expect(sanitizeMood("texto")).toBeNull();
  });
});

describe("sanitizeSession", () => {
  it("valida el tipo de pausa y limpia respuestas vacías", () => {
    const session = sanitizeSession({
      id: "s",
      kind: "noche",
      startedAt: "2026-12-18T19:00:00Z",
      endedAt: "2026-12-18T19:05:00Z",
      completed: true,
      durationSec: 300,
      answers: [
        { promptId: "noche-bien", prompt: "Algo que he hecho bien hoy es…", answer: "Descansar" },
        { promptId: "noche-dejar", prompt: "…", answer: "   " },
      ],
    });
    expect(session?.answers).toHaveLength(1);
    expect(sanitizeSession({ id: "s", kind: "otra", startedAt: "2026-12-18T19:00:00Z", endedAt: "2026-12-18T19:05:00Z" })).toBeNull();
  });
});
