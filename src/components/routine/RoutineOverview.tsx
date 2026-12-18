"use client";

import { ArrowRight, BookOpen, Clock, Play } from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/hooks/useSettings";
import { cx } from "@/lib/cx";
import { DAILY_ROUTINE_IDS, ROUTINES, routineHref } from "@/lib/routines/definitions";
import type { RoutineDefinition } from "@/lib/routines/types";
import { ROUTINE_VISUALS } from "./visuals";

function RoutineDetail({ routine, time }: { routine: RoutineDefinition; time?: string }) {
  const visual = ROUTINE_VISUALS[routine.id];
  const Icon = visual.icon;
  return (
    <article className="rounded-[1.75rem] border border-beige-100 bg-white/85 p-5 shadow-soft">
      <div className="flex items-center gap-4">
        <div className={cx("grid size-12 shrink-0 place-items-center rounded-2xl", visual.iconWrap)}>
          <Icon aria-hidden className="size-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.14em] text-ink-soft uppercase">
            {routine.moment}
            {time && <span className="tabular-nums"> · {time}</span>}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight">{routine.title}</h2>
        </div>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-ink">{routine.objective}</p>
      <ol className="mt-4 space-y-2">
        {routine.steps.map((step, index) => (
          <li key={step.id} className="flex items-center gap-3 text-[15px] text-night">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-beige-100 text-xs font-semibold text-ink tabular-nums">
              {index + 1}
            </span>
            {step.title}
          </li>
        ))}
      </ol>
      <div className="mt-5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-sm text-ink">
          <Clock aria-hidden className="size-4" />
          {routine.durationMinutes} minutos
        </span>
        <Link
          href={routineHref(routine.id)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-teal-700 px-5 text-[15px] font-medium text-white shadow-soft hover:bg-teal-800"
        >
          <Play aria-hidden className="size-4 fill-current" />
          Comenzar
        </Link>
      </div>
    </article>
  );
}

export function RoutineOverview() {
  const settings = useSettings();
  return (
    <div className="space-y-4">
      {DAILY_ROUTINE_IDS.map((id) => (
        <RoutineDetail key={id} routine={ROUTINES[id]} time={settings.schedule[id].time} />
      ))}

      <article className="rounded-[1.75rem] border border-lavender-100 bg-gradient-to-br from-lavender-50 to-white p-5 shadow-soft">
        <p className="text-xs font-semibold tracking-[0.14em] text-ink-soft uppercase">Cuando lo necesites</p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight">Necesito parar</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink">
          Una guía de 2 a 3 minutos para los momentos en que todo se acelera: parar, apoyar el cuerpo, respirar
          sin forzar y volver al presente.
        </p>
        <Link
          href="/parar"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-lavender-200 bg-white px-5 text-[15px] font-medium text-night hover:bg-lavender-50"
        >
          Empezar ahora
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </article>

      <Link
        href="/diario"
        className="flex items-center gap-4 rounded-[1.75rem] border border-beige-100 bg-white/70 p-5 transition-shadow hover:shadow-soft"
      >
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-beige-100 text-night">
          <BookOpen aria-hidden className="size-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold tracking-tight">Tu diario</h2>
          <p className="mt-0.5 text-sm text-ink">Tus reflexiones y notas, guardadas solo en este dispositivo.</p>
        </div>
        <ArrowRight aria-hidden className="size-5 text-ink-soft" />
      </Link>
    </div>
  );
}
