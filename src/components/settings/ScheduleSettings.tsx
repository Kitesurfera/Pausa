"use client";

import { useId } from "react";
import { ROUTINE_VISUALS } from "@/components/routine/visuals";
import { Toggle } from "@/components/ui/Toggle";
import { useSettings } from "@/hooks/useSettings";
import { cx } from "@/lib/cx";
import { isValidTime, WEEK_ORDER, WEEKDAY_NAMES, WEEKDAY_SHORT } from "@/lib/date";
import { REMINDER_MESSAGES } from "@/lib/reminders/messages";
import { REMINDER_ROUTINES } from "@/lib/reminders/schedule";
import { ROUTINES } from "@/lib/routines/definitions";
import type { RoutineSchedule } from "@/lib/settings/schema";
import { updateSettings } from "@/lib/settings/store";
import type { RoutineId, Weekday } from "@/types/domain";
import { Divider, SettingsSection } from "./SettingsSection";

const MOMENT_LABEL: Record<RoutineId, string> = { manana: "Mañana", tarde: "Tarde", noche: "Noche" };

function patch(routine: RoutineId, change: Partial<RoutineSchedule>) {
  updateSettings((s) => ({
    ...s,
    schedule: { ...s.schedule, [routine]: { ...s.schedule[routine], ...change } },
  }));
}

function DaysPicker({ routine, days }: { routine: RoutineId; days: Weekday[] }) {
  const labelId = useId();
  const toggle = (day: Weekday) =>
    patch(routine, {
      days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort(),
    });
  return (
    <div>
      <p id={labelId} className="text-sm font-medium text-night">
        Días
      </p>
      <div role="group" aria-labelledby={labelId} className="mt-2 grid grid-cols-7 gap-1.5">
        {WEEK_ORDER.map((day) => {
          const active = days.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              aria-label={WEEKDAY_NAMES[day]}
              onClick={() => toggle(day)}
              className={cx(
                "grid h-10 place-items-center rounded-full border text-sm font-semibold transition-colors",
                active ? "border-teal-600 bg-teal-50 text-teal-800" : "border-beige-200 bg-white text-ink-soft",
              )}
            >
              {WEEKDAY_SHORT[day]}
            </button>
          );
        })}
      </div>
      {days.length === 0 && (
        <p className="mt-2 text-sm text-ink">Sin días elegidos no habrá recordatorio para este momento.</p>
      )}
    </div>
  );
}

function MessagePicker({ routine, value }: { routine: RoutineId; value: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-medium text-night">Mensaje del recordatorio</legend>
      <div className="mt-2 space-y-2">
        {REMINDER_MESSAGES[routine].map((option) => (
          <label
            key={option.id}
            className={cx(
              "flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 text-[15px] leading-snug transition-colors",
              option.id === value ? "border-teal-500 bg-teal-50/60 text-night" : "border-beige-100 bg-white text-ink",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={option.id === value}
              onChange={() => patch(routine, { messageId: option.id })}
              className="mt-0.5 size-4 shrink-0 accent-teal-700"
            />
            <span>{option.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function RoutineScheduleCard({ routine, schedule }: { routine: RoutineId; schedule: RoutineSchedule }) {
  const definition = ROUTINES[routine];
  const visual = ROUTINE_VISUALS[routine];
  const Icon = visual.icon;
  const timeId = useId();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={cx("grid size-10 shrink-0 place-items-center rounded-2xl", visual.iconWrap)}>
          <Icon aria-hidden className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">{MOMENT_LABEL[routine]}</p>
          <p className="text-[15px] leading-snug font-medium break-words text-night">{definition.title}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <label htmlFor={timeId} className="text-[15px] font-medium text-night">
          Hora
          <span className="sr-only"> de la pausa de {MOMENT_LABEL[routine].toLowerCase()}</span>
        </label>
        <input
          id={timeId}
          type="time"
          step={60}
          value={schedule.time}
          onChange={(event) => {
            if (isValidTime(event.target.value)) patch(routine, { time: event.target.value });
          }}
          className="h-11 min-w-[8rem] shrink-0 rounded-2xl border border-beige-200 bg-white px-3 text-center font-medium tabular-nums text-night focus:border-teal-500 focus:outline-none"
        />
      </div>

      <Toggle
        checked={schedule.reminder}
        onChange={(reminder) => patch(routine, { reminder })}
        label="Recordatorio"
        description={schedule.reminder ? "Te avisará a esta hora los días elegidos." : "Sin aviso. La pausa sigue disponible."}
      />

      {schedule.reminder && (
        <>
          <DaysPicker routine={routine} days={schedule.days} />
          <MessagePicker routine={routine} value={schedule.messageId} />
        </>
      )}
    </div>
  );
}

export function ScheduleSettings() {
  const settings = useSettings();
  return (
    <SettingsSection
      id="horarios"
      title="Tus momentos"
      description="Elige a qué hora te viene bien cada pausa. Puedes cambiarlo cuando quieras."
    >
      {REMINDER_ROUTINES.map((routine, index) => (
        <div key={routine} className="space-y-5">
          {index > 0 && <Divider />}
          <RoutineScheduleCard routine={routine} schedule={settings.schedule[routine]} />
        </div>
      ))}
    </SettingsSection>
  );
}
