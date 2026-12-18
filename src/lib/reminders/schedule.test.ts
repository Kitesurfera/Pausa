import { describe, expect, it } from "vitest";
import { createDefaultSettings, toSchedulePayload } from "@/lib/settings/schema";
import { getZonedParts, isPaused, isReminderDue, parseSchedulePayload } from "./schedule";

describe("getZonedParts", () => {
  it("calcula fecha, día y minutos en la zona horaria indicada", () => {
    // 18 dic 2026 07:05 UTC = 08:05 en Madrid (viernes) y 02:05 en Nueva York.
    const date = new Date("2026-12-18T07:05:00Z");
    expect(getZonedParts(date, "Europe/Madrid")).toEqual({ dateKey: "2026-12-18", weekday: 5, minutes: 8 * 60 + 5 });
    expect(getZonedParts(date, "America/New_York")).toEqual({ dateKey: "2026-12-18", weekday: 5, minutes: 2 * 60 + 5 });
  });

  it("cambia de día correctamente cerca de medianoche", () => {
    const date = new Date("2026-12-18T23:30:00Z");
    expect(getZonedParts(date, "Europe/Madrid")).toMatchObject({ dateKey: "2026-12-19", weekday: 6, minutes: 30 });
  });
});

describe("isReminderDue", () => {
  const reminder = { time: "08:00", days: [1, 2, 3, 4, 5] as const, enabled: true };
  const parts = (minutes: number, weekday = 5) => ({ dateKey: "2026-12-18", weekday: weekday as 5, minutes });

  it("se activa desde la hora programada hasta el final del margen", () => {
    expect(isReminderDue({ ...reminder, days: [...reminder.days] }, parts(8 * 60), 30)).toBe(true);
    expect(isReminderDue({ ...reminder, days: [...reminder.days] }, parts(8 * 60 + 30), 30)).toBe(true);
    expect(isReminderDue({ ...reminder, days: [...reminder.days] }, parts(8 * 60 + 31), 30)).toBe(false);
    expect(isReminderDue({ ...reminder, days: [...reminder.days] }, parts(7 * 60 + 59), 30)).toBe(false);
  });

  it("respeta los días elegidos y el interruptor", () => {
    expect(isReminderDue({ ...reminder, days: [...reminder.days] }, parts(8 * 60, 6), 30)).toBe(false);
    expect(isReminderDue({ ...reminder, days: [...reminder.days], enabled: false }, parts(8 * 60), 30)).toBe(false);
  });
});

describe("isPaused", () => {
  const now = new Date("2026-12-18T10:00:00Z");
  it("solo pausa mientras la fecha es futura", () => {
    expect(isPaused(null, now)).toBe(false);
    expect(isPaused("2026-12-19T10:00:00Z", now)).toBe(true);
    expect(isPaused("2026-12-17T10:00:00Z", now)).toBe(false);
  });
});

describe("parseSchedulePayload", () => {
  const valid = toSchedulePayload(createDefaultSettings(), "Europe/Madrid");

  it("acepta el horario que genera la app", () => {
    expect(parseSchedulePayload(valid)).toEqual(valid);
  });

  it("rechaza zonas horarias, horas o mensajes no válidos", () => {
    expect(parseSchedulePayload({ ...valid, timeZone: "Marte/Olympus" })).toBeNull();
    expect(parseSchedulePayload({ ...valid, reminders: [{ ...valid.reminders[0], time: "25:00" }] })).toBeNull();
    expect(
      parseSchedulePayload({ ...valid, reminders: [{ ...valid.reminders[0], messageId: "<script>" }] }),
    ).toBeNull();
    expect(parseSchedulePayload({ ...valid, reminders: [valid.reminders[0], valid.reminders[0]] })).toBeNull();
  });

  it("no acepta campos extra con datos personales", () => {
    const parsed = parseSchedulePayload({ ...valid, note: "me siento mal" });
    expect(parsed).not.toHaveProperty("note");
  });
});
