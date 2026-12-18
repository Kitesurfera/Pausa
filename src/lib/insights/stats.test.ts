import { describe, expect, it } from "vitest";
import type { MoodEntry, RoutineSession } from "@/types/domain";
import { blockForHour, computeInsights, highestAnxietyBlock, insightMessages } from "./stats";

const NOW = new Date(2026, 11, 18, 21, 0); // 18 dic 2026, 21:00 local

function mood(day: number, hour: number, anxiety: number, extra: Partial<MoodEntry> = {}): MoodEntry {
  return {
    id: `m-${day}-${hour}-${anxiety}`,
    createdAt: new Date(2026, 11, day, hour, 10).toISOString(),
    anxiety,
    emotions: [],
    sensations: [],
    triggers: [],
    ...extra,
  };
}

function session(day: number, kind: RoutineSession["kind"], completed = true): RoutineSession {
  const end = new Date(2026, 11, day, 15, 0);
  return {
    id: `s-${day}-${kind}-${completed}`,
    kind,
    startedAt: new Date(end.getTime() - 120_000).toISOString(),
    endedAt: end.toISOString(),
    completed,
    durationSec: 120,
    answers: [],
  };
}

describe("blockForHour", () => {
  it("divide el día en mañana, tarde y noche", () => {
    expect(blockForHour(6)).toBe("manana");
    expect(blockForHour(12)).toBe("manana");
    expect(blockForHour(13)).toBe("tarde");
    expect(blockForHour(19)).toBe("tarde");
    expect(blockForHour(20)).toBe("noche");
    expect(blockForHour(2)).toBe("noche");
  });
});

describe("computeInsights", () => {
  it("calcula medias diarias y deja huecos sin datos", () => {
    const insights = computeInsights([mood(18, 9, 4), mood(18, 16, 6), mood(16, 10, 2)], [], NOW, 7);
    expect(insights.trend).toHaveLength(7);
    expect(insights.trend.at(-1)?.avg).toBe(5);
    expect(insights.trend.at(-1)?.count).toBe(2);
    expect(insights.trend.at(-2)?.avg).toBeNull();
    expect(insights.avgAnxiety).toBe(4);
    expect(insights.trendGranularity).toBe("day");
  });

  it("ignora registros fuera del periodo", () => {
    const insights = computeInsights([mood(1, 9, 9), mood(18, 9, 1)], [], NOW, 7);
    expect(insights.moodCount).toBe(1);
  });

  it("agrupa por semanas en periodos largos", () => {
    const insights = computeInsights([mood(18, 9, 3), mood(1, 9, 7)], [], NOW, 30);
    expect(insights.trendGranularity).toBe("week");
    const withData = insights.trend.filter((p) => p.avg !== null);
    expect(withData.map((p) => p.avg)).toEqual([7, 3]);
  });

  it("solo cuenta pausas completadas", () => {
    const insights = computeInsights([], [session(18, "manana"), session(18, "tarde", false), session(17, "sos")], NOW, 7);
    expect(insights.completedPauses).toBe(2);
    expect(insights.sosCount).toBe(1);
    expect(insights.pausesByKind.find((k) => k.id === "tarde")?.count).toBe(0);
  });

  it("excluye «Ninguna» de las sensaciones y ordena por frecuencia", () => {
    const insights = computeInsights(
      [
        mood(18, 9, 3, { sensations: ["ninguna"] }),
        mood(17, 9, 3, { sensations: ["cansancio", "tension-muscular"] }),
        mood(16, 9, 3, { sensations: ["cansancio"] }),
      ],
      [],
      NOW,
      7,
    );
    expect(insights.sensations.map((s) => s.id)).toEqual(["cansancio", "tension-muscular"]);
  });

  it("suma las situaciones del modo SOS", () => {
    const sos = { ...session(18, "sos"), triggers: ["trabajo" as const] };
    const insights = computeInsights([mood(18, 9, 3, { triggers: ["trabajo"] })], [sos], NOW, 7);
    expect(insights.triggers[0]).toMatchObject({ id: "trabajo", count: 2 });
  });
});

describe("mensajes", () => {
  it("solo señala un momento del día con datos suficientes y una diferencia clara", () => {
    const few = computeInsights([mood(18, 16, 8), mood(18, 9, 2)], [], NOW, 7);
    expect(highestAnxietyBlock(few.timeOfDay)).toBeNull();

    const enough = computeInsights(
      [mood(18, 16, 8), mood(17, 16, 7), mood(18, 9, 2), mood(17, 9, 3)],
      [session(18, "manana")],
      NOW,
      7,
    );
    expect(highestAnxietyBlock(enough.timeOfDay)?.block).toBe("tarde");
    const messages = insightMessages(enough);
    expect(messages).toContain("Esta semana has dedicado tiempo a cuidarte.");
    expect(messages).toContain("Has registrado más estrés durante las tardes.");
  });

  it("no afirma relaciones causales", () => {
    const insights = computeInsights([mood(18, 16, 8), mood(17, 16, 7)], [session(18, "tarde")], NOW, 7);
    const text = insightMessages(insights).join(" ").toLowerCase();
    expect(text).not.toMatch(/reducid|mejorad|gracias a|ha bajado|ha subido/);
  });

  it("no culpabiliza cuando no hay pausas", () => {
    const insights = computeInsights([mood(18, 9, 3)], [], NOW, 7);
    expect(insightMessages(insights)[0]).toBe("Cuando te venga bien, una pausa breve puede ser un buen comienzo.");
  });
});
