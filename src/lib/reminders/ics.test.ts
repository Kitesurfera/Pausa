import { describe, expect, it } from "vitest";
import { buildIcs, decodeCalendarQuery, encodeCalendarQuery } from "./ics";

const reminders = [
  { routine: "manana" as const, time: "08:00", days: [1, 2, 3, 4, 5] as (0 | 1 | 2 | 3 | 4 | 5 | 6)[], enabled: true, messageId: "manana-1" },
  { routine: "tarde" as const, time: "15:30", days: [0, 1, 2, 3, 4, 5, 6] as (0 | 1 | 2 | 3 | 4 | 5 | 6)[], enabled: true, messageId: "tarde-2" },
  { routine: "noche" as const, time: "19:00", days: [] as (0 | 1 | 2 | 3 | 4 | 5 | 6)[], enabled: true, messageId: "noche-1" },
];

describe("calendario .ics", () => {
  it("codifica y decodifica la URL sin datos personales", () => {
    const query = encodeCalendarQuery(reminders, "2026-12-19", false);
    expect(query).toBe("manana=08%3A00.12345.manana-1&tarde=15%3A30.0123456.tarde-2&desde=2026-12-19");
    const decoded = decodeCalendarQuery(new URLSearchParams(query));
    expect(decoded?.reminders.map((r) => r.routine)).toEqual(["manana", "tarde"]);
    expect(decoded?.fromDate).toBe("2026-12-19");
  });

  it("rechaza parámetros manipulados", () => {
    expect(decodeCalendarQuery(new URLSearchParams("manana=8:00.1.manana-1&desde=2026-12-19"))).toBeNull();
    expect(decodeCalendarQuery(new URLSearchParams("manana=08:00.9.manana-1&desde=2026-12-19"))).toBeNull();
    expect(decodeCalendarQuery(new URLSearchParams("desde=2026-12-19"))).toBeNull();
  });

  it("genera eventos repetidos que empiezan en un día elegido, con aviso", () => {
    // 19/12/2026 es sábado: la pausa de mañana (lunes a viernes) empieza el lunes 21.
    const ics = buildIcs({
      reminders,
      fromDate: "2026-12-19",
      origin: "https://pausa.example",
      now: new Date("2026-12-18T12:00:00Z"),
    });
    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("DTSTART:20261221T080000");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");
    expect(ics).toContain("DTSTART:20261219T153000");
    expect(ics).toContain("RRULE:FREQ=DAILY");
    expect(ics).toContain("TRIGGER:PT0M");
    expect(ics).not.toContain("pausa-noche");
    for (const line of ics.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it("en modo discreto no incluye el mensaje", () => {
    const ics = buildIcs({ reminders: reminders.slice(0, 1), fromDate: "2026-12-21", discreet: true });
    expect(ics).toContain("SUMMARY:PAUSA\r\n");
    expect(ics).not.toContain("regálate");
  });
});
